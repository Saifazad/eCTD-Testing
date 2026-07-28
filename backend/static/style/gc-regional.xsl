<?xml version="1.0" encoding="utf-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:output method="html" indent="yes" encoding="UTF-8"/>
<xsl:template match="/">
<html>
<head>
    <title>GCC Regional Module 1 Backbone</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background-color: #f4f6f9; color: #333; margin: 0; padding: 30px; }
        .container { max-width: 960px; margin: 0 auto; background: #ffffff; padding: 40px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); }
        h1 { color: #1e3a8a; border-bottom: 2px solid #e5e7eb; padding-bottom: 15px; margin-top: 0; font-size: 26px; }
        h2 { color: #374151; margin-top: 35px; border-left: 5px solid #3b82f6; padding-left: 12px; font-size: 18px; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; margin-bottom: 15px; }
        th, td { text-align: left; padding: 14px 16px; border-bottom: 1px solid #e5e7eb; font-size: 14px; }
        th { background-color: #f9fafb; color: #4b5563; font-weight: 600; width: 30%; }
        .file-table th { width: auto; background-color: #f3f4f6; }
        .file-table tr:hover { background-color: #f9fafb; }
        a { color: #2563eb; text-decoration: none; font-weight: 500; }
        a:hover { text-decoration: underline; }
        .badge { display: inline-block; padding: 4px 8px; font-size: 11px; font-weight: 600; border-radius: 6px; background-color: #e5e7eb; color: #374151; text-transform: uppercase; }
        .badge-new { background-color: #dcfce7; color: #166534; }
        .badge-replace { background-color: #fef9c3; color: #854d0e; }
        .badge-delete { background-color: #fee2e2; color: #991b1b; }
        code { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 13px; color: #d97706; background-color: #fffbeb; padding: 2px 6px; border-radius: 4px; border: 1px solid #fde68a; }
    </style>
</head>
<body>
    <div class="container">
        <h1>GCC Regional Module 1 Backbone Viewer</h1>
        <p style="color: #6b7280; font-size: 14px; margin-bottom: 25px;">
            This document renders the regional metadata envelope and document leaves compiled within the <strong>gc-regional.xml</strong> backbone.
        </p>
        
        <h2>Envelope Metadata</h2>
        <table>
            <xsl:for-each select="/*[local-name()='gc-backbone']/*[local-name()='gc-envelope']/*[local-name()='envelope']">
                <tr>
                    <th>Country</th>
                    <td><span class="badge"><xsl:value-of select="@country"/></span></td>
                </tr>
                <tr>
                    <th>Application Number</th>
                    <td><xsl:value-of select="*[local-name()='application']/*[local-name()='number']"/></td>
                </tr>
                <tr>
                    <th>Applicant</th>
                    <td><xsl:value-of select="*[local-name()='applicant']"/></td>
                </tr>
                <tr>
                    <th>Agency Code</th>
                    <td><xsl:value-of select="*[local-name()='agency']/@code"/></td>
                </tr>
                <tr>
                    <th>Submission Type</th>
                    <td><xsl:value-of select="*[local-name()='submission']/@type"/></td>
                </tr>
                <tr>
                    <th>Submission Unit</th>
                    <td><xsl:value-of select="*[local-name()='submission-unit']/@type"/></td>
                </tr>
                <tr>
                    <th>Procedure Type</th>
                    <td><xsl:value-of select="*[local-name()='procedure']/@type"/></td>
                </tr>
                <tr>
                    <th>Invented Name</th>
                    <td><strong><xsl:value-of select="*[local-name()='invented-name']"/></strong></td>
                </tr>
                <tr>
                    <th>INN (Active Substance)</th>
                    <td><xsl:value-of select="*[local-name()='inn']"/></td>
                </tr>
                <tr>
                    <th>Sequence</th>
                    <td><code><xsl:value-of select="*[local-name()='sequence']"/></code></td>
                </tr>
                <tr>
                    <th>Related Sequence</th>
                    <td>
                        <xsl:choose>
                            <xsl:when test="*[local-name()='related-sequence']">
                                <code><xsl:value-of select="*[local-name()='related-sequence']"/></code>
                            </xsl:when>
                            <xsl:otherwise>None</xsl:otherwise>
                        </xsl:choose>
                    </td>
                </tr>
                <tr>
                    <th>Submission Description</th>
                    <td><xsl:value-of select="*[local-name()='submission-description']"/></td>
                </tr>
            </xsl:for-each>
        </table>
        
        <h2>Document Leaves (Files)</h2>
        <table class="file-table">
            <thead>
                <tr>
                    <th style="width: 40%">Document Title</th>
                    <th style="width: 30%">File Destination</th>
                    <th style="width: 10%">Operation</th>
                    <th style="width: 20%">MD5 Checksum</th>
                </tr>
            </thead>
            <tbody>
                <xsl:for-each select="//*[local-name()='leaf']">
                    <tr>
                        <td><strong><xsl:value-of select="*[local-name()='title']"/></strong></td>
                        <td><a href="{@*[local-name()='href']}" target="_blank"><xsl:value-of select="@*[local-name()='href']"/></a></td>
                        <td>
                            <span>
                                <xsl:attribute name="class">
                                    <xsl:text>badge badge-</xsl:text>
                                    <xsl:value-of select="@operation"/>
                                </xsl:attribute>
                                <xsl:value-of select="@operation"/>
                            </span>
                        </td>
                        <td><code><xsl:value-of select="@checksum"/></code></td>
                    </tr>
                </xsl:for-each>
            </tbody>
        </table>
    </div>
</body>
</html>
</xsl:template>
</xsl:stylesheet>
