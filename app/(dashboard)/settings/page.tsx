'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Store } from '@/types';

const isDevDemo = !process.env.NEXT_PUBLIC_SUPABASE_URL;

const DEMO_STORE_DATA: Store = {
  id: 'demo-store-001',
  user_id: 'demo-user-001',
  name: 'うなぎ 川亭',
  description: '山梨県の老舗うなぎ専門店。創業50年の伝統の味。',
  category: 'restaurant',
  address: '山梨県甲府市丸の内1-2-3',
  keywords: ['山梨', 'うなぎ', '老舗'],
  logo_url: null,
  created_at: new Date().toISOString(),
};

export default function SettingsPage() {
  const supabase = createClient();
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [address, setAddress] = useState('');
  const [keywords, setKeywords] = useState('');

  useEffect(() => {
    if (isDevDemo) {
      setStore(DEMO_STORE_DATA);
      setName(DEMO_STORE_DATA.name);
      setDescription(DEMO_STORE_DATA.description || '');
      setCategory(DEMO_STORE_DATA.category || '');
      setAddress(DEMO_STORE_DATA.address || '');
      setKeywords((DEMO_STORE_DATA.keywords || []).join(', '));
      setLoading(false);
      return;
    }
    loadStore();
  }, []);

  async function loadStore() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('stores')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (data) {
      setStore(data);
      setName(data.name);
      setDescription(data.description || '');
      setCategory(data.category || '');
      setAddress(data.address || '');
      setKeywords((data.keywords || []).join(', '));
    }
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    if (isDevDemo) {
      setTimeout(() => {
        setMessage('保存しました（デモモード）');
        setSaving(false);
      }, 500);
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const storeData = {
      name,
      description: description || null,
      category: category || null,
      address: address || null,
      keywords: keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      user_id: user.id,
    };

    if (store) {
      const { error } = await supabase
        .from('stores')
        .update(storeData)
        .eq('id', store.id);

      if (error) {
        setMessage('保存に失敗しました');
      } else {
        setMessage('保存しました');
        loadStore();
      }
    } else {
      const { error } = await supabase.from('stores').insert(storeData);

      if (error) {
        setMessage('作成に失敗しました');
      } else {
        setMessage('店舗を登録しました');
        loadStore();
      }
    }
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">店舗設定</h1>

      {isDevDemo && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg mb-4 text-sm">
          デモモードで表示中（Supabase未接続）
        </div>
      )}

      {message && (
        <div
          className={`px-4 py-3 rounded-lg mb-4 text-sm ${
            message.includes('失敗')
              ? 'bg-red-50 text-red-600'
              : 'bg-green-50 text-green-600'
          }`}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            店舗名 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition text-gray-900"
            placeholder="例: うなぎ 川亭"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            店舗の説明
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition text-gray-900"
            placeholder="例: 山梨県の老舗うなぎ専門店"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            カテゴリ
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition text-gray-900"
          >
            <option value="">選択してください</option>
            <option value="restaurant">飲食店</option>
            <option value="beauty">美容院・サロン</option>
            <option value="clinic">クリニック</option>
            <option value="retail">小売店</option>
            <option value="other">その他</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            住所
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition text-gray-900"
            placeholder="例: 山梨県甲府市〇〇1-2-3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            キーワード
          </label>
          <input
            type="text"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent outline-none transition text-gray-900"
            placeholder="カンマ区切り（例: 山梨, うなぎ, 老舗）"
          />
          <p className="text-xs text-gray-400 mt-1">
            口コミ生成時に自然に含まれるキーワード
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 bg-[#FF6B35] text-white rounded-lg font-medium hover:bg-[#E55A2B] transition disabled:opacity-50"
        >
          {saving ? '保存中...' : store ? '保存する' : '店舗を登録する'}
        </button>
      </form>
    </div>
  );
}
