/* =====================================================================
   مسار أكتيف — طبقة التكامل مع الدفع والشحن
   ---------------------------------------------------------------------
   كل الموقع يتعامل مع الدفع والشحن عبر هذا الملف فقط.
   عند اعتماد بوابة دفع أو شركة شحن: عدّل الدوال هنا، وعبّئ
   payment و shipping في assets/data/config.js، وغيّر demoMode إلى false.
   لا يلزم تعديل app.js ولا الصفحات.

   شكل الطلب (order) اللي توصله الدوال:
   {
     id: "MA-123456",
     createdAt: "2026-12-12T15:00:00.000Z",
     currency: "SAR",
     items: [{ sku: "MA-TEE-HUMR", productId: "tee", color: "humr",
               size: "M", qty: 1, unitPrice: 119, lineTotal: 119 }],
     subtotal: 119, discountCode: "MASAR5", discount: 5.95,
     shipping: 25,              // من quoteShipping
     total: 113.05,
     customer: { name, phone, city, address }
   }
   ===================================================================== */
window.MASAR_COMMERCE = (function () {
  const cfg = window.MASAR_CONFIG || {};

  // تسعير الشحن: يرجع null حتى يُربط مزوّد (لا نخترع تكلفة)
  async function quoteShipping(order) {
    if (cfg.demoMode || !cfg.shipping.provider) {
      // محاكاة: رسوم ثابتة افتراضية، ومجاني فوق حد معيّن
      return order.subtotal - order.discount >= cfg.freeShippingOver ? 0 : cfg.shippingFee;
    }
    const r = await fetch(cfg.shipping.endpoint, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ city: order.customer.city, items: order.items })
    });
    return (await r.json()).amount;
  }

  // إنشاء الدفع: في الوضع التجريبي يرجع نجاح بدون أي إرسال
  async function submitOrder(order) {
    if (cfg.demoMode || !cfg.payment.provider) {
      return { ok: true, demo: true, orderId: order.id };
    }
    const r = await fetch(cfg.payment.endpoint, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order)
    });
    const data = await r.json();
    if (data.redirectUrl) location.href = data.redirectUrl; // صفحة الدفع لدى المزوّد
    return { ok: r.ok, demo: false, orderId: order.id, data };
  }

  return { quoteShipping, submitOrder };
})();
