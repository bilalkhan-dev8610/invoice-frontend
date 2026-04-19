import React from "react";

const formatMoney = (val) => {
  const num = Number(val || 0);
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const InvoiceView = ({ invoice }) => {
  return (
    <div className="max-w-4xl mx-auto bg-white shadow rounded-lg overflow-hidden">

      {/* HEADER */}
      <div className="bg-blue-600 text-white p-6 flex justify-between">
        <div>
          <h1 className="text-2xl font-bold">INVOICE</h1>
          <p className="text-sm text-blue-100">
            InvoiceFlow — Professional Billing
          </p>
        </div>

        <div className="text-right">
          <p className="font-semibold">{invoice.invoiceNumber}</p>
          <p className="text-sm">Date: {invoice.date}</p>
          <p className="text-xs mt-1 font-bold">
            {(invoice.status || "draft").toUpperCase()}
          </p>
        </div>
      </div>

      {/* BILL TO */}
      <div className="p-6">
        <p className="text-xs text-gray-400 font-semibold">BILL TO</p>
        <h2 className="text-lg font-semibold">{invoice.customerName}</h2>
        <p className="text-sm text-gray-600">{invoice.email}</p>
        <p className="text-sm text-gray-600">{invoice.phone}</p>
        <p className="text-sm text-gray-600">{invoice.address}</p>
      </div>

      {/* TABLE */}
      <div className="px-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-gray-100 text-gray-600 text-xs">
              <th className="text-left p-2">#</th>
              <th className="text-left p-2">ITEM</th>
              <th className="text-right p-2">QTY</th>
              <th className="text-right p-2">PRICE</th>
              <th className="text-right p-2">GST%</th>
              <th className="text-right p-2">DISC</th>
              <th className="text-right p-2">TOTAL</th>
            </tr>
          </thead>

          <tbody>
            {(invoice.items || []).map((item, i) => (
              <tr key={i} className="border-b">
                <td className="p-2">{i + 1}</td>
                <td className="p-2 font-medium">{item.name}</td>
                <td className="p-2 text-right">{item.quantity}</td>
                <td className="p-2 text-right">Rs {formatMoney(item.price)}</td>
                <td className="p-2 text-right">{item.gst}%</td>
                <td className="p-2 text-right">
                  {item.discountType === "fixed"
                    ? `Rs ${formatMoney(item.discount)}`
                    : `${item.discount}%`}
                </td>
                <td className="p-2 text-right font-semibold">
                  Rs {formatMoney(item.total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* TOTALS */}
      <div className="p-6 flex justify-end">
        <div className="w-64 text-sm">
          <div className="flex justify-between py-1">
            <span>Subtotal</span>
            <span>Rs {formatMoney(invoice.subtotal)}</span>
          </div>

          <div className="flex justify-between py-1">
            <span>GST</span>
            <span>Rs {formatMoney(invoice.totalGST)}</span>
          </div>

          <div className="flex justify-between py-1">
            <span>Discount</span>
            <span>- Rs {formatMoney(invoice.totalDiscount)}</span>
          </div>

          <div className="border-t mt-2 pt-2 bg-blue-600 text-white rounded px-3 py-2 flex justify-between font-bold">
            <span>Grand Total</span>
            <span>Rs {formatMoney(invoice.grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* TERMS */}
      <div className="px-6 pb-6 text-xs text-gray-500">
        <p className="font-semibold text-gray-600 mb-1">
          TERMS & CONDITIONS
        </p>
        <p>
          Payment due within 15 days. Late payments may attract interest at 2% per month.
        </p>
      </div>
    </div>
  );
};

export default InvoiceView;