import hashlib
import uuid
from lxml import etree
from typing import List, Dict

def make_leaf_element(parent, f):
    leaf = etree.SubElement(
        parent, "leaf",
        ID=f.get('leaf_id') or f"id_{uuid.uuid4().hex[:8]}",
        operation=f.get('operation', 'new'),
        checksum=f['checksum'],
        **{
            "checksum-type": "md5",
            "{http://www.w3.org/1999/xlink}type": "simple",
            "{http://www.w3.org/1999/xlink}href": f['relative_path']
        }
    )
    etree.SubElement(leaf, "title").text = f['title']
    return leaf

def generate_gcc_xml(metadata: Dict, file_infos: List[Dict]) -> str:
    nsmap = {
        'gc': 'http://sfda.gov.sa',
        'xlink': 'http://www.w3.org/1999/xlink'
    }
    
    # Root element: gc:gc-backbone
    root = etree.Element("{http://sfda.gov.sa}gc-backbone", nsmap=nsmap)
    root.set("dtd-version", "1.1")
    root.set("{http://www.w3.org/XML/1998/namespace}lang", metadata.get('lang', 'en'))
    
    # gc-envelope
    gc_envelope = etree.SubElement(root, "gc-envelope")
    
    # envelope with country attribute
    country = metadata.get('country', 'sa')
    envelope = etree.SubElement(gc_envelope, "envelope", country=country)
    
    # application
    application = etree.SubElement(envelope, "application")
    app_num = metadata.get('app_number') or "PENDING"
    etree.SubElement(application, "number").text = app_num
    
    # applicant
    etree.SubElement(envelope, "applicant").text = metadata.get('applicant', '')
    
    # agency
    agency_map = {
        "sa": "SA-SFDA",
        "ae": "AE-MOH",
        "bh": "BH-MOH",
        "kw": "KW-MOH",
        "om": "OM-MOH",
        "qa": "QA-NHA",
        "ye": "YE-MOPHP"
    }
    agency_code = agency_map.get(country.lower(), "SA-SFDA")
    etree.SubElement(envelope, "agency", code=agency_code)
    
    # atc (optional)
    if metadata.get('atc'):
        etree.SubElement(envelope, "atc").text = metadata.get('atc')
        
    # submission
    etree.SubElement(envelope, "submission", type=metadata.get('submission_type', 'new-gen'))
    
    # submission-unit
    etree.SubElement(envelope, "submission-unit", type=metadata.get('submission_unit', 'initial'))
    
    # procedure
    etree.SubElement(envelope, "procedure", type=metadata.get('procedure', 'gcc'))
    
    # invented-name
    etree.SubElement(envelope, "invented-name").text = metadata.get('product_name', '')
    
    # inn (optional)
    if metadata.get('active_substance'):
        etree.SubElement(envelope, "inn").text = metadata.get('active_substance')
        
    # sequence
    etree.SubElement(envelope, "sequence").text = metadata.get('sequence', '0000')
    
    # related-sequence (optional)
    rel_seq = metadata.get('related_sequence')
    if rel_seq:
        etree.SubElement(envelope, "related-sequence").text = rel_seq
        
    # submission-description
    desc = metadata.get('submission_description') or f"Submission for {metadata.get('product_name', '')}"
    etree.SubElement(envelope, "submission-description").text = desc

    # m1-gc section
    m1_gc = etree.SubElement(root, "m1-gc")
    
    # Group files by section keys
    section_files = {}
    for f in file_infos:
        section_files.setdefault(f['section'], []).append(f)
        
    # 1. Cover Letter (1.0) -> specific
    if "1.0" in section_files:
        cover_elem = etree.SubElement(m1_gc, "m1-0-cover")
        specific = etree.SubElement(cover_elem, "specific", country=country)
        for f in section_files["1.0"]:
            make_leaf_element(specific, f)
            
    # 2. Application Form (1.2) -> specific
    if "1.2" in section_files:
        form_elem = etree.SubElement(m1_gc, "m1-2-form")
        specific = etree.SubElement(form_elem, "specific", country=country)
        for f in section_files["1.2"]:
            make_leaf_element(specific, f)
            
    # 3. Product Information (1.3)
    pi_keys = ["1.3.1", "1.3.2", "1.3.3.1", "1.3.3.2", "1.3.4", "1.3.5"]
    if any(k in section_files for k in pi_keys):
        pi_elem = etree.SubElement(m1_gc, "m1-3-pi")
        
        # 1.3.1 SPC -> pi-doc with type="spc"
        if "1.3.1" in section_files:
            spc_elem = etree.SubElement(pi_elem, "m1-3-1-spc")
            for f in section_files["1.3.1"]:
                doc = etree.SubElement(spc_elem, "pi-doc", country=country, type="spc", **{"{http://www.w3.org/XML/1998/namespace}lang": metadata.get('lang', 'ar')})
                make_leaf_element(doc, f)
                
        # 1.3.2 Labeling -> pi-doc with type="label"
        if "1.3.2" in section_files:
            lbl_elem = etree.SubElement(pi_elem, "m1-3-2-label")
            for f in section_files["1.3.2"]:
                doc = etree.SubElement(lbl_elem, "pi-doc", country=country, type="label", **{"{http://www.w3.org/XML/1998/namespace}lang": metadata.get('lang', 'ar')})
                make_leaf_element(doc, f)
                
        # 1.3.3 Patient Information Leaflet -> pi-doc with type="pil"
        if "1.3.3.1" in section_files or "1.3.3.2" in section_files:
            pil_elem = etree.SubElement(pi_elem, "m1-3-3-pil")
            if "1.3.3.1" in section_files:  # Arabic PIL
                for f in section_files["1.3.3.1"]:
                    doc = etree.SubElement(pil_elem, "pi-doc", country=country, type="pil", **{"{http://www.w3.org/XML/1998/namespace}lang": "ar"})
                    make_leaf_element(doc, f)
            if "1.3.3.2" in section_files:  # English PIL
                for f in section_files["1.3.3.2"]:
                    doc = etree.SubElement(pil_elem, "pi-doc", country=country, type="pil", **{"{http://www.w3.org/XML/1998/namespace}lang": "en"})
                    make_leaf_element(doc, f)
                    
        # 1.3.4 Artwork (mockups) -> specific
        if "1.3.4" in section_files:
            mock_elem = etree.SubElement(pi_elem, "m1-3-4-mockup")
            specific = etree.SubElement(mock_elem, "specific", country=country)
            for f in section_files["1.3.4"]:
                make_leaf_element(specific, f)
                
        # 1.3.5 Samples -> specific
        if "1.3.5" in section_files:
            samp_elem = etree.SubElement(pi_elem, "m1-3-5-samples")
            specific = etree.SubElement(samp_elem, "specific", country=country)
            for f in section_files["1.3.5"]:
                make_leaf_element(specific, f)
                
    # 4. Expert Info (1.4) -> direct child tags containing leaf
    expert_keys = ["1.4.1", "1.4.2", "1.4.3"]
    if any(k in section_files for k in expert_keys):
        exp_elem = etree.SubElement(m1_gc, "m1-4-expert")
        if "1.4.1" in section_files:
            child = etree.SubElement(exp_elem, "m1-4-1-quality")
            for f in section_files["1.4.1"]: make_leaf_element(child, f)
        if "1.4.2" in section_files:
            child = etree.SubElement(exp_elem, "m1-4-2-non-clinical")
            for f in section_files["1.4.2"]: make_leaf_element(child, f)
        if "1.4.3" in section_files:
            child = etree.SubElement(exp_elem, "m1-4-3-clinical")
            for f in section_files["1.4.3"]: make_leaf_element(child, f)
            
    # 5. Environrisk (1.5) -> direct child tags containing leaf
    env_keys = ["1.5.1", "1.5.2"]
    if any(k in section_files for k in env_keys):
        env_elem = etree.SubElement(m1_gc, "m1-5-environrisk")
        if "1.5.1" in section_files:
            child = etree.SubElement(env_elem, "m1-5-1-non-gmo")
            for f in section_files["1.5.1"]: make_leaf_element(child, f)
        if "1.5.2" in section_files:
            child = etree.SubElement(env_elem, "m1-5-2-gmo")
            for f in section_files["1.5.2"]: make_leaf_element(child, f)
            
    # 6. Pharmacovigilance (1.6) -> direct child tags containing leaf
    ph_keys = ["1.6.1", "1.6.2"]
    if any(k in section_files for k in ph_keys):
        ph_elem = etree.SubElement(m1_gc, "m1-6-pharmacovigilance")
        if "1.6.1" in section_files:
            child = etree.SubElement(ph_elem, "m1-6-1-pharmacovigilance-system")
            for f in section_files["1.6.1"]: make_leaf_element(child, f)
        if "1.6.2" in section_files:
            child = etree.SubElement(ph_elem, "m1-6-2-risk-management-system")
            for f in section_files["1.6.2"]: make_leaf_element(child, f)
            
    # 7. Certificates (1.7) -> direct child tags containing leaf
    cert_keys = [f"1.7.{i}" for i in range(1, 11)]
    if any(k in section_files for k in cert_keys):
        cert_elem = etree.SubElement(m1_gc, "m1-7-certificates")
        for i in range(1, 11):
            k = f"1.7.{i}"
            if k in section_files:
                tag_name = f"m1-7-{i}-gmp" if i==1 else f"m1-7-{i}-cpp" if i==2 else f"m1-7-{i}-analysis-substance" if i==3 else f"m1-7-{i}-analysis-excipients" if i==4 else f"m1-7-{i}-alcohol-content" if i==5 else f"m1-7-{i}-pork-content" if i==6 else f"m1-7-{i}-certificate-tse" if i==7 else f"m1-7-{i}-diluent-coloring-agents" if i==8 else f"m1-7-{i}-patent-information" if i==9 else f"m1-7-10-letter-access-dmf"
                child = etree.SubElement(cert_elem, tag_name)
                for f in section_files[k]: make_leaf_element(child, f)
                
    # 8. Pricing (1.8) -> direct child tags containing leaf
    pr_keys = ["1.8.1", "1.8.2"]
    if any(k in section_files for k in pr_keys):
        pr_elem = etree.SubElement(m1_gc, "m1-8-pricing")
        if "1.8.1" in section_files:
            child = etree.SubElement(pr_elem, "m1-8-1-price-list")
            for f in section_files["1.8.1"]: make_leaf_element(child, f)
        if "1.8.2" in section_files:
            child = etree.SubElement(pr_elem, "m1-8-2-other-document")
            for f in section_files["1.8.2"]: make_leaf_element(child, f)
            
    # 9. Responses (1.9) -> specific
    if "1.9" in section_files:
        resp_elem = etree.SubElement(m1_gc, "m1-9-responses")
        specific = etree.SubElement(resp_elem, "specific", country=country)
        for f in section_files["1.9"]:
            make_leaf_element(specific, f)
            
    # 10. Additional Data -> specific
    if "additional-data" in section_files:
        add_elem = etree.SubElement(m1_gc, "m1-additional-data")
        specific = etree.SubElement(add_elem, "specific", country=country)
        for f in section_files["additional-data"]:
            make_leaf_element(specific, f)
            
    xml_str = etree.tostring(root, pretty_print=True, encoding='utf-8').decode()
    return '<?xml-stylesheet type="text/xsl" href="../../util/style/gc-regional.xsl"?>\n' + xml_str

def generate_ich_xml(gcc_checksum: str) -> str:
    root = etree.Element("{http://www.ich.org/ectd}ectd", nsmap={'ectd': 'http://www.ich.org/ectd'}, dtd_version="3.2")
    m1 = etree.SubElement(root, "m1-administrative-information-and-prescribing-information")
    leaf = etree.SubElement(m1, "leaf", ID="gcc_root", operation="new", checksum=gcc_checksum, **{"checksum-type": "md5"})
    etree.SubElement(leaf, "title").text = "GCC Regional Module 1"
    etree.SubElement(leaf, "link-text").text = "m1/gc/gc-regional.xml"
    xml_str = etree.tostring(root, pretty_print=True, encoding='utf-8').decode()
    return '<?xml-stylesheet type="text/xsl" href="util/style/index.xsl"?>\n' + xml_str

def validate_gcc_xml(xml_str: str, dtd_path: str) -> bool:
    try:
        dtd = etree.DTD(dtd_path)
        root = etree.fromstring(xml_str.encode())
        is_valid = dtd.validate(root)
        if not is_valid:
            print("DTD validation errors:")
            for error in dtd.error_log:
                print(error)
        return is_valid
    except Exception as e:
        print(f"DTD Validation Error: {e}")
        return False