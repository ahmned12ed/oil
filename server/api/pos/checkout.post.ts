import { defineEventHandler, readBody } from 'h3';
// import { PrismaClient } from '@prisma/client';

// const prisma = new PrismaClient();

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { items, totalAmount, pricingTier = 'Retail' } = body;

    console.log('--- Processing Sale ---');
    console.log('Items:', items);
    console.log('Total:', totalAmount);

    // 1. (Optional) Deduct stock and save to local DB
    /*
    for (const item of items) {
      await prisma.product.update({
        where: { id: item.id },
        data: { stockQuantity: { decrement: item.quantity } }
      });
      
      await prisma.sale.create({
        data: {
          productId: item.id,
          quantity: item.quantity,
          pricingTier: pricingTier,
          salePrice: item.retailPrice,
          totalAmount: item.retailPrice * item.quantity
        }
      });
    }
    */

    // 2. Trigger Make Webhook
    const MAKE_WEBHOOK_URL = process.env.MAKE_WEBHOOK_URL;

    if (MAKE_WEBHOOK_URL) {
        try {
            await $fetch(MAKE_WEBHOOK_URL, {
                method: 'POST',
                body: {
                    transaction_id: `SALE-${Date.now()}`,
                    items: items.map(i => ({
                        name: i.name,
                        quantity: i.quantity,
                        price: i.retailPrice,
                        total: i.retailPrice * i.quantity
                    })),
                    grand_total: totalAmount,
                    timestamp: new Date().toISOString()
                }
            });
            console.log('Make Webhook triggered successfully');
        } catch (error) {
            console.error('Failed to trigger Make Webhook:', error);
        }
    } else {
        console.warn('MAKE_WEBHOOK_URL not found in .env');
    }

    return {
        success: true,
        message: 'Sale processed successfully'
    };
});
