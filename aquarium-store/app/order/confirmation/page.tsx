import React from 'react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { CheckCircle2, ShoppingBag, Truck, CreditCard } from 'lucide-react'

interface ConfirmProps {
  searchParams: Promise<{ order_id?: string; trx_id?: string }>
}

export const revalidate = 0 // Live page

export default async function OrderConfirmationPage({ searchParams }: ConfirmProps) {
  const { order_id, trx_id } = await searchParams
  const supabase = await createClient()

  if (!order_id) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-md text-center bg-white p-8 rounded-lg border border-slate-200 shadow-sm">
          <p className="text-red-500 font-semibold mb-4">Invalid Confirmation Link</p>
          <Link href="/" className="inline-block bg-emerald-600 px-6 py-2 rounded text-white text-sm font-semibold hover:bg-emerald-500">
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  // Fetch order details
  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('id', order_id)
    .single()

  if (!order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-md text-center bg-white p-8 rounded-lg border border-slate-200 shadow-sm">
          <p className="text-red-500 font-semibold mb-4">Order record not found</p>
          <Link href="/" className="inline-block bg-emerald-600 px-6 py-2 rounded text-white text-sm font-semibold hover:bg-emerald-500">
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  const codToCollect = order.payment_method === 'COD' 
    ? Number(order.total_price) - Number(order.delivery_charge)
    : 0

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <main className="flex-grow flex items-center justify-center p-4 py-16">
        <div className="w-full max-w-xl bg-white rounded-xl border border-slate-200 p-8 shadow-md text-center space-y-6">
          
          <div className="flex justify-center">
            <CheckCircle2 className="h-16 w-16 text-emerald-600 bg-emerald-50 rounded-full p-1.5" />
          </div>
          
          <div>
            <h1 className="text-2xl font-extrabold text-slate-950">Order Placed Successfully!</h1>
            <p className="mt-1.5 text-sm text-slate-500">Thank you for shopping at AquaStore.</p>
          </div>

          {/* Transaction Summary Panel */}
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-6 text-left text-xs space-y-3">
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">Order ID:</span>
              <span className="font-bold text-slate-900">{order.id}</span>
            </div>
            
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">bKash Transaction ID:</span>
              <span className="font-mono font-bold text-slate-900">{trx_id || 'N/A'}</span>
            </div>

            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">Billing Customer:</span>
              <span className="font-bold text-slate-900">{order.customer_name} ({order.customer_phone})</span>
            </div>

            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">Payment Option:</span>
              <span className="font-bold text-slate-900 uppercase">
                {order.payment_method === 'COD' ? 'Cash on Delivery' : 'Fully Prepaid bKash'}
              </span>
            </div>

            <div className="flex justify-between text-sm pt-1">
              <span className="text-slate-900 font-semibold">Total Paid Now:</span>
              <span className="font-bold text-emerald-600">৳{Number(order.payment_method === 'COD' ? order.delivery_charge : order.total_price).toLocaleString()}</span>
            </div>
          </div>

          {/* Delivery Note Box */}
          <div className="rounded-lg bg-blue-50 border border-blue-100 p-5 text-left text-xs space-y-2 text-blue-800">
            <div className="flex items-center gap-1.5 font-bold">
              <Truck className="h-4 w-4" />
              <span>Courier Dispatch details:</span>
            </div>
            {order.payment_method === 'COD' ? (
              <p className="leading-relaxed">
                Your delivery charge is paid. We have requested Pathao Courier to dispatch your parcel. 
                Please keep **৳{codToCollect.toLocaleString()}** cash ready to pay the courier agent upon doorstep delivery.
              </p>
            ) : (
              <p className="leading-relaxed">
                Your order is fully prepaid. We have requested Pathao Courier to dispatch your parcel. 
                Your Cash on Delivery (COD) amount is **৳0**. You do not need to pay anything to the delivery agent.
              </p>
            )}
            
            {order.pathao_consignment_id && (
              <div className="pt-2">
                <span className="font-semibold block">Pathao Tracking Consignment ID:</span>
                <span className="font-mono bg-white border border-blue-200 px-2 py-0.5 rounded text-blue-900 font-bold block w-fit mt-1">
                  {order.pathao_consignment_id}
                </span>
              </div>
            )}
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/"
              className="flex items-center justify-center gap-1.5 rounded-md bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              Return to Catalog
            </Link>
          </div>

        </div>
      </main>
    </div>
  )
}
