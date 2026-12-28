import {formatMoney, formatQuantity} from '@/lib/documents/format';
import {
    previewItems,
    previewMetaRows,
    previewSections,
    previewTitle,
    previewTotalsRows,
} from '@/lib/documents/preview';
import type {BusinessDocument, DocumentTemplateInfo, DocumentTotals} from '@/lib/documents/types';

const PAPER = {
    a4: {width: 595.276, height: 841.89},
    letter: {width: 612, height: 792},
} as const;

type DocumentPreviewProps = {
    document: BusinessDocument;
    totals: DocumentTotals;
    template: DocumentTemplateInfo;
    logoUrl: string | null;
};

export function DocumentPreview({document, totals, template, logoUrl}: DocumentPreviewProps) {
    const paper = PAPER[document.paperSize] ?? PAPER.a4;
    const meta = previewMetaRows(document);
    const items = previewItems(document, totals);
    const totalsRows = previewTotalsRows(totals, document.type);
    const sections = previewSections(document);
    const businessName = document.business.name?.trim() || document.business.company?.trim() || 'Your business';
    const customerName = document.customer.company?.trim() || document.customer.name?.trim() || 'Customer';
    const customerLabel = document.type === 'invoice' ? 'Bill to' : document.type === 'receipt' ? 'Customer' : 'Prepared for';
    const contactLine = (party: BusinessDocument['business']) => [party.email, party.phone, party.website].filter(Boolean).join('  ·  ');
    const body = `${template.typography.body}pt`;
    const small = `${template.typography.small}pt`;

    return <div className="overflow-x-auto rounded-xl border bg-slate-100 p-3 sm:p-4" data-testid="document-preview" aria-label="Document preview">
        <div
            className="paper-surface mx-auto bg-white shadow-sm [zoom:0.46] sm:[zoom:0.62] lg:[zoom:0.7] xl:[zoom:0.8]"
            style={{
                width: `${paper.width}pt`,
                minHeight: `${paper.height}pt`,
                padding: `${template.margins.top}pt ${template.margins.right}pt ${template.margins.bottom}pt ${template.margins.left}pt`,
                color: template.textColor,
                fontFamily: 'ui-sans-serif, system-ui, sans-serif',
            }}
        >
            <header className="flex items-start justify-between gap-6">
                <div style={{maxWidth: '55%'}}>
                    {logoUrl && template.showLogo && <img src={logoUrl} alt="" className="mb-2 max-h-[54pt] max-w-[150pt] object-contain"/>}
                    <p style={{fontSize: `${template.typography.heading + 2}pt`, lineHeight: 1.2, fontWeight: 700, color: template.accentColor}}>
                        {businessName}
                    </p>
                    {document.business.addressLines.map((line, index) => <p key={index} style={{fontSize: small, color: template.mutedColor, lineHeight: 1.4}}>{line}</p>)}
                    {contactLine(document.business) !== '' && <p style={{fontSize: small, color: template.mutedColor, lineHeight: 1.4}}>{contactLine(document.business)}</p>}
                    {document.business.taxId && <p style={{fontSize: small, color: template.mutedColor, lineHeight: 1.4}}>Tax ID: {document.business.taxId}</p>}
                </div>
                <div className="text-right" style={{maxWidth: '45%'}}>
                    <p style={{fontSize: `${template.typography.title}pt`, lineHeight: 1.1, fontWeight: 700, color: template.accentColor}}>
                        {previewTitle(document.type)}
                    </p>
                    {document.meta.number !== '' && <p style={{fontSize: `${template.typography.body + 1}pt`, fontWeight: 700, marginTop: '4pt'}}>{document.meta.number}</p>}
                    {meta.map(row => <p key={row.label} style={{fontSize: small, color: template.mutedColor, lineHeight: 1.4}}>{row.label}: {row.value}</p>)}
                </div>
            </header>

            <hr style={{borderColor: template.ruleColor, marginTop: '14pt', marginBottom: '16pt'}}/>

            <section>
                <p style={{fontSize: small, fontWeight: 700, color: template.mutedColor, textTransform: 'uppercase', letterSpacing: '0.04em'}}>{customerLabel}</p>
                <p style={{fontSize: `${template.typography.body + 1}pt`, fontWeight: 700, marginTop: '2pt'}}>{customerName}</p>
                {document.customer.company && document.customer.name && <p style={{fontSize: small, color: template.mutedColor, lineHeight: 1.4}}>{document.customer.name}</p>}
                {document.customer.addressLines.map((line, index) => <p key={index} style={{fontSize: small, color: template.mutedColor, lineHeight: 1.4}}>{line}</p>)}
                {contactLine(document.customer) !== '' && <p style={{fontSize: small, color: template.mutedColor, lineHeight: 1.4}}>{contactLine(document.customer)}</p>}
                {document.customer.taxId && <p style={{fontSize: small, color: template.mutedColor, lineHeight: 1.4}}>Tax ID: {document.customer.taxId}</p>}
            </section>

            <table className="w-full border-collapse" style={{marginTop: '18pt', fontSize: body}}>
                <thead>
                    <tr style={{borderTop: `0.6pt solid ${template.ruleColor}`, borderBottom: `0.6pt solid ${template.ruleColor}`}}>
                        <th className="text-left font-semibold" style={{fontSize: small, color: template.mutedColor, padding: `${template.table.rowPadding}pt 0`, width: '38%'}}>Description</th>
                        <th className="text-right font-semibold" style={{fontSize: small, color: template.mutedColor, width: '9%'}}>Qty</th>
                        <th className="text-right font-semibold" style={{fontSize: small, color: template.mutedColor, width: '17%'}}>Unit price</th>
                        {items.showDiscount && <th className="text-right font-semibold" style={{fontSize: small, color: template.mutedColor, width: '13%'}}>Discount</th>}
                        {items.showTax && <th className="text-right font-semibold" style={{fontSize: small, color: template.mutedColor, width: '9%'}}>Tax</th>}
                        <th className="text-right font-semibold" style={{fontSize: small, color: template.mutedColor, width: '17%'}}>Amount</th>
                    </tr>
                </thead>
                <tbody>
                    {items.rows.map((row, index) => <tr key={index} style={{borderBottom: `0.5pt solid ${template.ruleColor}`}}>
                        <td style={{padding: `${template.table.rowPadding}pt 0`, verticalAlign: 'top'}}>{row.line.description}</td>
                        <td className="text-right" style={{verticalAlign: 'top'}}>
                            {formatQuantity(row.line.quantityMilli)}
                            {items.showUnit && row.line.unit && <span className="block" style={{fontSize: small, color: template.mutedColor}}>{row.line.unit}</span>}
                        </td>
                        <td className="text-right" style={{verticalAlign: 'top'}}>{row.unitPrice}</td>
                        {items.showDiscount && <td className="text-right" style={{verticalAlign: 'top'}}>{row.discount ?? ''}</td>}
                        {items.showTax && <td className="text-right" style={{verticalAlign: 'top'}}>{row.tax ?? ''}</td>}
                        <td className="text-right" style={{verticalAlign: 'top'}}>{row.total}</td>
                    </tr>)}
                </tbody>
            </table>

            <div className="ml-auto" style={{width: '260pt', marginTop: '10pt', fontSize: body}}>
                {totalsRows.map((row, index) => <div
                    key={`${row.label}-${index}`}
                    className="flex items-baseline justify-between gap-4"
                    style={{
                        borderTop: row.emphasis ? `0.6pt solid ${template.ruleColor}` : undefined,
                        paddingTop: row.emphasis ? '4pt' : '2pt',
                        marginTop: row.emphasis ? '4pt' : undefined,
                        fontWeight: row.emphasis ? 700 : 400,
                    }}
                >
                    <span style={{color: row.emphasis ? template.textColor : template.mutedColor}}>{row.label}</span>
                    <span>{row.value}</span>
                </div>)}
            </div>

            {sections.length > 0 && <div style={{marginTop: '20pt'}}>
                {sections.map(section => <div key={section.title} style={{marginBottom: '10pt'}}>
                    <p style={{fontSize: `${template.typography.small + 0.5}pt`, fontWeight: 700, color: template.accentColor}}>{section.title}</p>
                    <p style={{fontSize: body, lineHeight: 1.45, whiteSpace: 'pre-line'}}>{section.body}</p>
                </div>)}
            </div>}

            {document.type === 'quotation' && document.acceptance && <div style={{marginTop: '16pt'}}>
                <p style={{fontSize: `${template.typography.small + 0.5}pt`, fontWeight: 700, color: template.accentColor}}>Acceptance</p>
                <p style={{fontSize: body, lineHeight: 1.45}}>{document.acceptance.statement}</p>
                <div className="flex gap-6" style={{marginTop: '26pt'}}>
                    <div style={{flex: 1, borderTop: `0.6pt solid ${template.mutedColor}`, paddingTop: '4pt', fontSize: small, color: template.mutedColor}}>
                        {document.acceptance.signatureLabel}
                    </div>
                    {document.acceptance.showDate && <div style={{flex: 1, borderTop: `0.6pt solid ${template.mutedColor}`, paddingTop: '4pt', fontSize: small, color: template.mutedColor}}>Date</div>}
                </div>
            </div>}

            <footer className="flex items-center justify-between" style={{marginTop: '24pt', fontSize: small, color: template.mutedColor}}>
                <span>{businessName}</span>
                <span>Preview</span>
            </footer>
        </div>
    </div>;
}
