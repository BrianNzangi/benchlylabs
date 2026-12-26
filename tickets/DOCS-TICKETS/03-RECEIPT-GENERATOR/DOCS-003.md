# DOCS-003 — Receipt Generator

## Objective

Implement a receipt generator using the shared document foundation.

## Tool identity

- Category: Documents
- Slug: receipt-generator
- Name: Receipt Generator

## Receipt functionality

### Business information

- Business name, logo, address, email, phone, website, tax registration number.

### Customer information

- Customer name, contact details, optional address.

### Receipt metadata

- Receipt number, receipt date, payment date, payment method, transaction reference, currency.

### Purchased items

- Description, quantity, unit price, discount, tax, line total.

### Payment information

- Subtotal, discounts, tax, total paid, payment reference, amount received,
  change returned where applicable, balance where applicable.

### Additional details

- Notes, thank-you message, refund or return policy.
- Records an already completed or manually reported transaction. No payment collection.

## Templates

- Standard receipt, Modern receipt, Retail receipt, Service receipt.
- Consistent with the shared document foundation.

## Exports

- PDF download, print, A4, US Letter.
- Compact receipt layout suitable for narrow printing where practical.

## Tests

Receipt calculations, payment metadata, discounts, taxes, currency, change calculations,
PDF rendering, validation, guest access.

## Acceptance criteria

A guest can create, customise, preview, print and download a receipt without an account.
