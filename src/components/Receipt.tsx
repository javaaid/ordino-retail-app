import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Sale } from '../types';

interface ReceiptProps {
  sale: Sale;
  sellerName: string;
  vatNumber: string;
  address: string;
}

const generateTLVBase64 = (
  sellerName: string,
  vatNumber: string,
  timestamp: string,
  invoiceTotal: string,
  vatTotal: string
) => {
  const getTLV = (tag: number, value: string) => {
    const encoder = new TextEncoder();
    const valueBytes = encoder.encode(value);
    const tlv = new Uint8Array(2 + valueBytes.length);
    tlv[0] = tag;
    tlv[1] = valueBytes.length;
    tlv.set(valueBytes, 2);
    return tlv;
  };

  const tlv1 = getTLV(1, sellerName);
  const tlv2 = getTLV(2, vatNumber);
  const tlv3 = getTLV(3, timestamp);
  const tlv4 = getTLV(4, invoiceTotal);
  const tlv5 = getTLV(5, vatTotal);

  const totalLength = tlv1.length + tlv2.length + tlv3.length + tlv4.length + tlv5.length;
  const combined = new Uint8Array(totalLength);
  
  let offset = 0;
  combined.set(tlv1, offset); offset += tlv1.length;
  combined.set(tlv2, offset); offset += tlv2.length;
  combined.set(tlv3, offset); offset += tlv3.length;
  combined.set(tlv4, offset); offset += tlv4.length;
  combined.set(tlv5, offset); offset += tlv5.length;

  let binary = '';
  const len = combined.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(combined[i]);
  }
  return btoa(binary);
};

export const Receipt: React.FC<ReceiptProps> = ({ sale, sellerName, vatNumber, address }) => {
  const totalExclVat = sale.total - sale.vat;
  
  // Format timestamp to ISO 8601
  const date = new Date(sale.timestamp);
  const isoTimestamp = date.toISOString();
  
  const qrCodeData = generateTLVBase64(
    sellerName,
    vatNumber,
    isoTimestamp,
    sale.total.toFixed(2),
    sale.vat.toFixed(2)
  );

  return (
    <div className="bg-white text-black p-6 w-80 mx-auto font-mono text-sm shadow-2xl print:shadow-none print:w-full print:p-0">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="font-bold text-xl mb-1">{sellerName}</h1>
        <p className="text-xs mb-2">{address}</p>
        <div className="text-xs mb-4 flex flex-col items-center">
          <span className="font-bold">VAT Number / الرقم الضريبي</span>
          <span>{vatNumber}</span>
        </div>
        
        <h2 className="font-bold text-base border-y border-black py-2 mb-4 text-center">
          Simplified Tax Invoice<br/>
          فاتورة ضريبية مبسطة
        </h2>
      </div>

      {/* Invoice Details */}
      <div className="mb-4 text-xs space-y-2 border-b border-black pb-4">
        {sale.customer && sale.customer !== 'Walk-in Customer' && (
          <div className="flex justify-between items-center">
            <span className="w-1/3">Customer:</span>
            <span className="font-bold text-center w-1/3">{sale.customer}</span>
            <span className="w-1/3 text-right">العميل</span>
          </div>
        )}
        <div className="flex justify-between items-center">
          <span className="w-1/3">Invoice No:</span>
          <span className="font-bold text-center w-1/3">{sale.invoiceNumber}</span>
          <span className="w-1/3 text-right">رقم الفاتورة</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="w-1/3">Issue Date:</span>
          <span className="font-bold text-center w-1/3">{date.toLocaleDateString()}</span>
          <span className="w-1/3 text-right">تاريخ الإصدار</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="w-1/3">Issue Time:</span>
          <span className="font-bold text-center w-1/3">{date.toLocaleTimeString()}</span>
          <span className="w-1/3 text-right">وقت الإصدار</span>
        </div>
      </div>

      {/* Line Items */}
      <div className="mb-4">
        <div className="text-[10px] font-bold flex justify-between border-b border-black pb-2 mb-2">
          <div className="w-2/5">Item<br/>الصنف</div>
          <div className="w-1/5 text-center">Qty<br/>الكمية</div>
          <div className="w-1/5 text-right">Price<br/>السعر</div>
          <div className="w-1/5 text-right">Total<br/>المجموع</div>
        </div>
        {sale.items.map((item, index) => {
          const itemTotal = item.price * item.quantity;
          const rawVatRate = item.vat_rate !== undefined ? item.vat_rate : 15;
          const vatRate = Math.max(0, rawVatRate);
          const itemPriceExclVat = itemTotal / (1 + (vatRate / 100));
          const itemVat = itemTotal - itemPriceExclVat;
          
          return (
            <div key={index} className="text-[10px] border-b border-black/20 border-dashed py-2">
              <div className="font-bold mb-1">{item.name}</div>
              <div className="flex justify-between items-center">
                <div className="w-2/5 text-[8px] text-gray-600">
                  <div>Taxable: {itemPriceExclVat.toFixed(2)}</div>
                  <div>VAT ({rawVatRate === -1 ? 'Exempt' : `${rawVatRate}%`}): {itemVat.toFixed(2)}</div>
                </div>
                <div className="w-1/5 text-center">{item.quantity}</div>
                <div className="w-1/5 text-right">{(item.price / (1 + (vatRate / 100))).toFixed(2)}</div>
                <div className="w-1/5 text-right font-bold">{itemTotal.toFixed(2)}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Totals */}
      <div className="border-t border-black pt-2 mb-6 text-xs">
        <div className="flex justify-between items-center mb-1">
          <div className="flex flex-col">
            <span>Total Taxable Amount</span>
            <span className="text-[9px] text-gray-600">الإجمالي الخاضع للضريبة</span>
          </div>
          <span>{totalExclVat.toFixed(2)} SAR</span>
        </div>

        <div className="flex justify-between items-center mb-2">
          <div className="flex flex-col">
            <span>Total VAT</span>
            <span className="text-[9px] text-gray-600">إجمالي ضريبة القيمة المضافة</span>
          </div>
          <span>{sale.vat.toFixed(2)} SAR</span>
        </div>

        <div className="flex justify-between items-center font-bold text-sm mt-2 pt-2 border-t border-black">
          <div className="flex flex-col">
            <span>Total Amount Due</span>
            <span className="text-[10px] font-normal">الإجمالي المستحق</span>
          </div>
          <span className="text-base">{sale.total.toFixed(2)} SAR</span>
        </div>
      </div>

      {/* QR Code */}
      <div className="flex flex-col items-center justify-center border-t border-black pt-6">
        <QRCodeSVG value={qrCodeData} size={140} level="M" />
        <p className="text-[10px] mt-3 text-center opacity-70">
          ZATCA Compliant QR Code
        </p>
      </div>
    </div>
  );
};
