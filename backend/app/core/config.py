import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_DIR = os.path.join(BASE_DIR, "data")
STATIC_DIR = os.path.join(BASE_DIR, "static")
DTD_DIR = os.path.join(STATIC_DIR, "dtd")
STYLE_DIR = os.path.join(STATIC_DIR, "style")

os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(DTD_DIR, exist_ok=True)
os.makedirs(STYLE_DIR, exist_ok=True)