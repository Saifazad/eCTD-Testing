# GCC v1.5 Hardcoded Rules - Appendix 2 Mapping
SECTIONS_CONFIG = {
    "1.0": {
        "name": "Cover Letter",
        "folder": "10-cover",
        "xml_element": "m1-0-cover",
        "exts": [".pdf"],
        "mandatory": True,
        "country_specific": False
    },
    "1.2": {
        "name": "Application Form",
        "folder": "12-form",
        "xml_element": "m1-2-form",
        "exts": [".pdf", ".xml", ".rtf"],
        "mandatory": True,
        "country_specific": False
    },
    "1.3.1": {
        "name": "Summary of Product Characteristics (SPC)",
        "folder": "13-pi/131-spc/{country}/{lang}",
        "xml_element": "m1-3-1-spc",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": True
    },
    "1.3.2": {
        "name": "Labeling",
        "folder": "13-pi/132-labeling/{country}/{lang}",
        "xml_element": "m1-3-2-label",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": True
    },
    "1.3.3.1": {
        "name": "Arabic PIL",
        "folder": "13-pi/133-leaflet/{country}/ar",
        "xml_element": "m1-3-3-pil",
        "exts": [".pdf"],
        "mandatory": True,
        "country_specific": True
    },
    "1.3.3.2": {
        "name": "English PIL",
        "folder": "13-pi/133-leaflet/{country}/en",
        "xml_element": "m1-3-3-pil",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": True
    },
    "1.3.4": {
        "name": "Artwork (mock-ups)",
        "folder": "13-pi/134-artwork/{country}/{lang}",
        "xml_element": "m1-3-4-mockup",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": True
    },
    "1.3.5": {
        "name": "Samples",
        "folder": "13-pi/135-samples/{country}/{lang}",
        "xml_element": "m1-3-5-samples",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": True
    },
    "1.4.1": {
        "name": "Expert Quality",
        "folder": "14-expert/141-quality",
        "xml_element": "m1-4-1-quality",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.4.2": {
        "name": "Non clinical",
        "folder": "14-expert/142-nonclinical",
        "xml_element": "m1-4-2-non-clinical",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.4.3": {
        "name": "Clinical",
        "folder": "14-expert/143-clinical",
        "xml_element": "m1-4-3-clinical",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.5.1": {
        "name": "Non-GMO",
        "folder": "15-environrisk/151-nongmo",
        "xml_element": "m1-5-1-non-gmo",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.5.2": {
        "name": "GMO",
        "folder": "15-environrisk/152-gmo",
        "xml_element": "m1-5-2-gmo",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.6.1": {
        "name": "Pharmacovigilance System",
        "folder": "16-pharmacovigilance/161-phvig-system",
        "xml_element": "m1-6-1-pharmacovigilance-system",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.6.2": {
        "name": "Risk Management Plan (RMP)",
        "folder": "16-pharmacovigilance/162-riskmgt-system",
        "xml_element": "m1-6-2-risk-management-system",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.7.1": {
        "name": "GMP Certificate",
        "folder": "17-certificates/171-gmp",
        "xml_element": "m1-7-1-gmp",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.7.2": {
        "name": "CPP or Free-sales",
        "folder": "17-certificates/172-cpp",
        "xml_element": "m1-7-2-cpp",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.7.3": {
        "name": "Certificate of analysis - Drug Substance / Finished Product",
        "folder": "17-certificates/173-analysis-substance",
        "xml_element": "m1-7-3-analysis-substance",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.7.4": {
        "name": "Certificate of analysis - Excipients",
        "folder": "17-certificates/174-analysis-excipients",
        "xml_element": "m1-7-4-analysis-excipients",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.7.5": {
        "name": "Alcohol-content declaration",
        "folder": "17-certificates/175-alcohol-content",
        "xml_element": "m1-7-5-alcohol-content",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.7.6": {
        "name": "Pork-content declaration",
        "folder": "17-certificates/176-pork-content",
        "xml_element": "m1-7-6-pork-content",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.7.7": {
        "name": "Certificate of suitability for TSE",
        "folder": "17-certificates/177-certificate-tse",
        "xml_element": "m1-7-7-certificate-tse",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.7.8": {
        "name": "The diluents and coloring agents in the product formula",
        "folder": "17-certificates/178-diluent-coloring-agents",
        "xml_element": "m1-7-8-diluent-coloring-agents",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.7.9": {
        "name": "Patent Information",
        "folder": "17-certificates/179-patent-information",
        "xml_element": "m1-7-9-patent-information",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.7.10": {
        "name": "Letter of access or acknowledgements to DMF",
        "folder": "17-certificates/1710-letter-access-dmf",
        "xml_element": "m1-7-10-letter-access-dmf",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.8.1": {
        "name": "Price list",
        "folder": "18-pricing/181-price-list",
        "xml_element": "m1-8-1-price-list",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.8.2": {
        "name": "Other documents related",
        "folder": "18-pricing/182-other-doc",
        "xml_element": "m1-8-2-other-document",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": False
    },
    "1.9": {
        "name": "Responses to questions",
        "folder": "19-responses/{country}",
        "xml_element": "m1-9-responses",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": True
    },
    "additional-data": {
        "name": "Additional data",
        "folder": "additional-data/{country}",
        "xml_element": "m1-additional-data",
        "exts": [".pdf"],
        "mandatory": False,
        "country_specific": True
    },
}