import React, { useState, useEffect, useContext } from 'react';
import { useApp } from '../../context/AppContext';
import { walletService, WalletInfo } from '../../services/walletService';
import { CreditCard, History, Building, Hash, User as UserIcon, CheckCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

export default function WalletPage() {
  const { user } = useApp();
  const [walletInfo, setWalletInfo] = useState<WalletInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditingBank, setIsEditingBank] = useState(false);
  const [bankData, setBankData] = useState({
    bankName: '',
    bankAccountNumber: '',
    bankAccountName: ''
  });
  const [withdrawing, setWithdrawing] = useState(false);

  const fetchWallet = async () => {
    if (!user) return;
    try {
      const data = await walletService.getWalletInfo(user.id);
      setWalletInfo(data);
      setBankData({
        bankName: data.bankName || '',
        bankAccountNumber: data.bankAccountNumber || '',
        bankAccountName: data.bankAccountName || ''
      });
    } catch (error) {
      console.error('Error fetching wallet info:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, [user]);

  const handleUpdateBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await walletService.updateBankInfo(user.id, bankData);
      toast.success('Cập nhật thông tin ngân hàng thành công!');
      setIsEditingBank(false);
      fetchWallet();
    } catch (error) {
      toast.error('Có lỗi xảy ra khi cập nhật.');
    }
  };

  const handleWithdraw = async () => {
    if (!walletInfo?.bankName || !walletInfo?.bankAccountNumber) {
      toast.warning('Vui lòng cập nhật thông tin ngân hàng trước khi rút tiền!');
      return;
    }
    if (walletInfo.balance <= 0) {
      toast.warning('Số dư không đủ để rút!');
      return;
    }

    const amount = prompt('Nhập số tiền muốn rút (tối đa ' + walletInfo.balance.toLocaleString('vi-VN') + ' ₫):', walletInfo.balance.toString());
    if (!amount) return;
    const withdrawAmount = parseInt(amount);
    if (isNaN(withdrawAmount) || withdrawAmount <= 0 || withdrawAmount > walletInfo.balance) {
      toast.error('Số tiền không hợp lệ!');
      return;
    }

    try {
      setWithdrawing(true);
      await walletService.withdraw(user!.id, withdrawAmount);
      toast.success('Rút tiền thành công!');
      fetchWallet();
    } catch (error: any) {
      toast.error(error.response?.data || 'Có lỗi xảy ra khi rút tiền');
    } finally {
      setWithdrawing(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Đang tải...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Ví của tôi</h1>
        <Link to="/profile" className="text-blue-600 hover:underline">Về trang cá nhân</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Balance Card */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white opacity-10"></div>
          <div className="relative z-10">
            <h2 className="text-blue-100 font-medium mb-2 flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Số dư khả dụng
            </h2>
            <div className="text-4xl md:text-5xl font-bold mb-6">
              {walletInfo?.balance.toLocaleString('vi-VN')} ₫
            </div>
            <button 
              onClick={handleWithdraw}
              disabled={withdrawing}
              className="bg-white text-blue-600 font-semibold py-2 px-6 rounded-lg hover:bg-blue-50 transition-colors disabled:opacity-70"
            >
              {withdrawing ? 'Đang xử lý...' : 'Rút tiền'}
            </button>
          </div>
        </div>

        {/* Bank Info Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <Building className="w-5 h-5 text-gray-500" />
              Tài khoản nhận tiền
            </h2>
            {!isEditingBank && (
              <button 
                onClick={() => setIsEditingBank(true)}
                className="text-blue-600 text-sm hover:underline"
              >
                Chỉnh sửa
              </button>
            )}
          </div>

          {isEditingBank ? (
            <form onSubmit={handleUpdateBank} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ngân hàng</label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={bankData.bankName}
                    onChange={(e) => setBankData({...bankData, bankName: e.target.value})}
                    placeholder="VD: Vietcombank"
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số tài khoản</label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={bankData.bankAccountNumber}
                    onChange={(e) => setBankData({...bankData, bankAccountNumber: e.target.value})}
                    placeholder="Nhập số tài khoản"
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên chủ tài khoản</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={bankData.bankAccountName}
                    onChange={(e) => setBankData({...bankData, bankAccountName: e.target.value})}
                    placeholder="VD: NGUYEN VAN A"
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 uppercase"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">Lưu</button>
                <button type="button" onClick={() => setIsEditingBank(false)} className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200">Hủy</button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              {walletInfo?.bankName ? (
                <>
                  <div>
                    <div className="text-sm text-gray-500">Ngân hàng</div>
                    <div className="font-medium text-gray-900">{walletInfo.bankName}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Số tài khoản</div>
                    <div className="font-medium text-gray-900">{walletInfo.bankAccountNumber}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Tên chủ tài khoản</div>
                    <div className="font-medium text-gray-900 uppercase">{walletInfo.bankAccountName}</div>
                  </div>
                </>
              ) : (
                <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                  <CreditCard className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p>Chưa cập nhật thông tin ngân hàng</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <History className="w-5 h-5 text-gray-500" />
          Lịch sử giao dịch
        </h2>
        
        {walletInfo?.transactions && walletInfo.transactions.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {walletInfo.transactions.map((tx) => (
              <div key={tx.id} className="py-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === '+' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {tx.type === '+' ? <CheckCircle className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      {tx.description}
                      {tx.status === 'PENDING' && (
                        <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                          Chờ Admin duyệt
                        </span>
                      )}
                      {tx.status === 'REJECTED' && (
                        <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                          Bị từ chối
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(tx.createdAt).toLocaleString('vi-VN')}
                    </div>
                  </div>
                </div>
                <div className={`font-semibold ${tx.type === '+' ? 'text-green-600' : 'text-red-600'} ${tx.status === 'REJECTED' ? 'line-through opacity-50' : ''}`}>
                  {tx.type}{tx.amount.toLocaleString('vi-VN')} ₫
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            Chưa có giao dịch nào
          </div>
        )}
      </div>
    </div>
  );
}
