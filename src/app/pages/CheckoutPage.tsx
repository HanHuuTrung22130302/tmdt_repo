import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useApp } from '../../context/AppContext';

export default function CheckoutPage() {

  const { id } = useParams();

  const navigate = useNavigate();

  const [listing, setListing] = useState<any>(null);

  const [receiverName, setReceiverName] =
    useState('');

  const [receiverPhone, setReceiverPhone] =
    useState('');

  const [shippingAddress, setShippingAddress] =
    useState('');

  const [note, setNote] =
    useState('');

  const [paymentMethod, setPaymentMethod] =
    useState('VNPAY');

    const { user } = useApp();

  useEffect(() => {

    fetch(
      `http://localhost:8080/api/listings/${id}`
    )
      .then(res => res.json())
      .then(data => setListing(data));

  }, [id]);

  const handleCheckout = async () => {

    try {

      const response = await fetch(
        'http://localhost:8080/api/orders/create',
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify({

            buyerId: user ? user.id : null,

            listingId: listing.id,

            receiverName,

            receiverPhone,

            shippingAddress,

            note,

            paymentMethod
          })
        }
      );

      const data = await response.json();

      if (
        paymentMethod === 'VNPAY'
      ) {

        window.location.href =
          data.paymentUrl;

        return;
      }

      navigate('/orders');

    } catch (error) {

      console.error(error);

      alert('Lỗi checkout');
    }
  };

  if (!listing) {

    return <div>Loading...</div>;
  }

  return (

    <div className="max-w-3xl mx-auto p-6">

      <div className="bg-white rounded-lg shadow p-6">

        <h1 className="text-2xl font-bold mb-6">

          Thanh toán

        </h1>

        <div className="mb-6">

          <h2 className="font-semibold">
            {listing.title}
          </h2>

          <p className="text-red-600 font-bold text-xl">

            {listing.price?.toLocaleString('vi-VN')} ₫

          </p>
        </div>

        <div className="space-y-4">

          <input
            placeholder="Tên người nhận"
            value={receiverName}
            onChange={(e) =>
              setReceiverName(e.target.value)
            }
            className="w-full border p-3 rounded-lg"
          />

          <input
            placeholder="Số điện thoại"
            value={receiverPhone}
            onChange={(e) =>
              setReceiverPhone(e.target.value)
            }
            className="w-full border p-3 rounded-lg"
          />

          <textarea
            placeholder="Địa chỉ giao hàng"
            value={shippingAddress}
            onChange={(e) =>
              setShippingAddress(e.target.value)
            }
            className="w-full border p-3 rounded-lg"
          />

          <textarea
            placeholder="Ghi chú"
            value={note}
            onChange={(e) =>
              setNote(e.target.value)
            }
            className="w-full border p-3 rounded-lg"
          />

          <div>

            <h3 className="font-semibold mb-2">
              Phương thức thanh toán
            </h3>

            <div className="space-y-2">

              <label className="flex gap-2">

                <input
                  type="radio"
                  checked={
                    paymentMethod === 'VNPAY'
                  }
                  onChange={() =>
                    setPaymentMethod('VNPAY')
                  }
                />

                VNPay
              </label>

              <label className="flex gap-2">

                <input
                  type="radio"
                  checked={
                    paymentMethod === 'COD'
                  }
                  onChange={() =>
                    setPaymentMethod('COD')
                  }
                />

                Thanh toán khi nhận hàng
              </label>

            </div>
          </div>

          <button
            onClick={handleCheckout}
            className="w-full bg-blue-600 text-white py-3 rounded-lg"
          >

            Thanh toán

          </button>
        </div>
      </div>
    </div>
  );
}