<?xml version="1.0" encoding="utf-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:output method="html" indent="yes" encoding="UTF-8"/>
<xsl:template match="/">
<html>
<head>
    <title>ICH eCTD Submission Index</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background-color: #f3f4f6; color: #1f2937; margin: 0; padding: 40px; }
        .container { max-width: 800px; margin: 0 auto; background: #ffffff; padding: 30px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
        h1 { color: #1e3a8a; font-size: 24px; border-bottom: 2px solid #e5e7eb; padding-bottom: 12px; margin-top: 0; }
        .info { background-color: #eff6ff; border-left: 4px solid #3b82f6; padding: 12px 16px; margin: 20px 0; font-size: 14px; color: #1e40af; border-radius: 4px; }
        ul { list-style-type: none; padding-left: 0; margin-top: 20px; }
        li { padding: 12px 16px; border-bottom: 1px solid #f3f4f6; font-size: 14px; display: flex; justify-content: space-between; align-items: center; }
        li:last-child { border-bottom: none; }
        a { color: #2563eb; text-decoration: none; font-weight: 600; }
        a:hover { text-decoration: underline; }
        code { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 12px; background-color: #f3f4f6; padding: 2px 6px; border-radius: 4px; border: 1px solid #e5e7eb; }
    </style>
</head>
<body>
    <div class="container">
        <h1>ICH eCTD Submission Index Viewer</h1>
        <div class="info">
            This is the root index file for the eCTD submission (DTD Version 3.2). It references the regional Module 1 contents.
        </div>
        
        <h2>Submission Modules</h2>
        <ul>
            <xsl:for-each select="//*[local-name()='leaf']">
                <li>
                    <span>
                        📁 <strong><xsl:value-of select="*[local-name()='title']"/></strong>
                    </span>
                    <span>
                        <a href="{*[local-name()='link-text']}"><xsl:value-of select="*[local-name()='link-text']"/></a>
                    </span>
                    <span>
                        MD5: <code><xsl:value-of select="@checksum"/></code>
                    </span>
                </li>
            </xsl:for-each>
        </ul>
    </div>
</body>
</html>
</xsl:template>
</xsl:stylesheet>
