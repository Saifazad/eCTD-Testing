import os
import re
from fastapi import UploadFile, HTTPException
import PyPDF2

async def validate_and_rename(file: UploadFile, section_key: str, country: str) -> tuple[str, list[str]]:
    from app.core.rules import SECTIONS_CONFIG
    config = SECTIONS_CONFIG.get(section_key)
    if not config:
        raise ValueError("Invalid section")

    filename = file.filename
    if not filename:
        raise ValueError("Filename is missing")

    ext = os.path.splitext(filename)[1].lower()
    allowed_exts = config.get("exts")
    if not isinstance(allowed_exts, list) or ext not in allowed_exts:
        raise ValueError(f"Extension {ext} not allowed. Allowed: {allowed_exts}")

    base = os.path.splitext(filename)[0].lower()
    if not re.match(r'^[a-z0-9\-]+$', base):
        raise ValueError("Filename must only contain a-z, 0-9, and hyphens")

    if not base.startswith(country):
        new_name = f"{country}-{base}{ext}"
    else:
        new_name = f"{base}{ext}"

    warnings = []
    if ext == ".pdf":
        is_encrypted = False
        is_linearized = False
        
        # 1. Read first 1024 bytes to check linearization (Fast Web View)
        try:
            file.file.seek(0)
            header = file.file.read(1024)
            if b"/Linearized" in header:
                is_linearized = True
        except Exception:
            pass
        finally:
            file.file.seek(0)

        if not is_linearized:
            warnings.append("Fast Web View (PDF linearization) is not active. (Recommended Best Practice)")

        # 2. Parse PDF with PyPDF2 for passwords and outlines
        reader = None
        try:
            reader = PyPDF2.PdfReader(file.file)
            is_encrypted = reader.is_encrypted
        except Exception as e:
            is_encrypted = False
            warnings.append(f"Could not parse PDF layout: {e}")
        finally:
            file.file.seek(0)
        
        if is_encrypted:
            raise ValueError("Password-protected PDFs are NOT allowed!")
            
        # 3. Check outline zoom properties (Inherit Zoom) & targets
        if reader is not None and not is_encrypted:
            try:
                outlines = reader.outline
                non_inherit_zoom = []
                invalid_targets = []
                
                def inspect_bookmarks(items):
                    if items is None:
                        return
                    if isinstance(items, list):
                        for item in items:
                            inspect_bookmarks(item)
                    else:
                        # Destination object
                        title = items.get('/Title', 'Untitled')
                        zoom = getattr(items, 'zoom', None)
                        if zoom is not None and zoom != 0:
                            non_inherit_zoom.append(f"'{title}' (zoom: {zoom})")
                        
                        # Target validation
                        page = items.get('/Page')
                        if page is None and not items.get('/URI') and not items.get('/A'):
                            invalid_targets.append(f"'{title}'")
                            
                inspect_bookmarks(outlines)
                if non_inherit_zoom:
                    warnings.append(f"Bookmarks without 'Inherit Zoom': {', '.join(non_inherit_zoom)}. (Recommended Best Practice)")
                if invalid_targets:
                    warnings.append(f"Bookmarks with invalid/missing targets: {', '.join(invalid_targets)}. (Recommended Best Practice)")
                    
                # 4. Check for absolute links in annotations (Relative Bookmarks / links)
                has_absolute = False
                for page in reader.pages:
                    if '/Annots' in page:
                        annots = page['/Annots']
                        if hasattr(annots, 'get_object'):
                            annots = annots.get_object()
                        if isinstance(annots, list):
                            for ref in annots:
                                annot = ref.get_object() if hasattr(ref, 'get_object') else ref
                                if annot.get('/Subtype') == '/Link':
                                    action = annot.get('/A')
                                    if action:
                                        action = action.get_object() if hasattr(action, 'get_object') else action
                                        if action.get('/S') == '/GoToR':
                                            file_spec = action.get('/F')
                                            if file_spec:
                                                file_path = file_spec.get_object() if hasattr(file_spec, 'get_object') else file_spec
                                                if isinstance(file_path, str) and (":" in file_path or file_path.startswith('/') or file_path.startswith('\\')):
                                                    has_absolute = True
                if has_absolute:
                    warnings.append("Found absolute (non-relative) external hyperlinks. Links should be relative. (Recommended Best Practice)")
            except Exception:
                pass
            finally:
                file.file.seek(0)
                
    return new_name, warnings