'use client';

import { useState, useEffect, useRef, use } from 'react';
import { QRCodeSVG, QRCodeCanvas } from 'qrcode.react';
import Link from 'next/link';
import type { Survey, Store } from '@/types';

interface SurveyWithStore extends Survey {
  stores: Store;
}

export default function QRPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [survey, setSurvey] = useState<SurveyWithStore | null>(null);
  const [loading, setLoading] = useState(true);
  const canvasRef = useRef<HTMLDivElement>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const surveyUrl = `${appUrl}/survey/${id}`;

  useEffect(() => {
    fetch(`/api/surveys/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.id) setSurvey(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  function downloadPNG() {
    const canvas = canvasRef.current?.querySelector('canvas');
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr-${survey?.title || 'survey'}.png`;
    a.click();
  }

  function downloadSVG() {
    const svg = canvasRef.current?.querySelector('svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr-${survey?.title || 'survey'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function printTemplate() {
    const printContent = printRef.current;
    if (!printContent) return;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>QRコード印刷</title>
          <style>
            body { font-family: 'Noto Sans JP', sans-serif; margin: 0; padding: 40px; text-align: center; }
            .container { max-width: 600px; margin: 0 auto; }
            h1 { font-size: 24px; margin-bottom: 8px; }
            p { font-size: 14px; color: #666; margin-bottom: 32px; }
            .qr-wrapper { display: inline-block; padding: 24px; border: 2px solid #eee; border-radius: 12px; }
            .footer { margin-top: 32px; font-size: 12px; color: #999; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>${survey?.stores?.name || ''}</h1>
            <p>${survey?.title || 'アンケート'}</p>
            <div class="qr-wrapper">
              ${printContent.innerHTML}
            </div>
            <p style="margin-top: 24px;">スマートフォンでQRコードを読み取って<br>アンケートにご協力ください</p>
            <div class="footer">Powered by Diginoma</div>
          </div>
        </body>
      </html>
    `);
    win.document.close();
    win.print();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    );
  }

  if (!survey) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">アンケートが見つかりません</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">QRコード</h1>
        <Link
          href="/surveys"
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          ← アンケート一覧に戻る
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <h2 className="font-semibold text-gray-800 mb-2">{survey.title}</h2>
        <p className="text-sm text-gray-500 mb-6">{survey.stores?.name}</p>

        {/* SVG version for display and SVG download */}
        <div className="inline-block p-6 bg-white border-2 border-gray-100 rounded-xl">
          <div ref={canvasRef}>
            <QRCodeSVG
              value={surveyUrl}
              size={200}
              bgColor="#FFFFFF"
              fgColor="#1A1A2E"
              level="M"
            />
            {/* Hidden canvas for PNG download */}
            <div className="hidden">
              <QRCodeCanvas
                value={surveyUrl}
                size={400}
                bgColor="#FFFFFF"
                fgColor="#1A1A2E"
                level="M"
              />
            </div>
          </div>
        </div>

        {/* Hidden QR for print */}
        <div className="hidden">
          <div ref={printRef}>
            <QRCodeSVG
              value={surveyUrl}
              size={250}
              bgColor="#FFFFFF"
              fgColor="#1A1A2E"
              level="M"
            />
          </div>
        </div>

        <p className="text-xs text-gray-400 mt-4 break-all">{surveyUrl}</p>

        <div className="flex gap-3 justify-center mt-6">
          <button
            onClick={downloadPNG}
            className="px-5 py-2.5 bg-[#FF6B35] text-white rounded-lg text-sm font-medium hover:bg-[#E55A2B] transition"
          >
            PNG ダウンロード
          </button>
          <button
            onClick={downloadSVG}
            className="px-5 py-2.5 border border-[#FF6B35] text-[#FF6B35] rounded-lg text-sm font-medium hover:bg-orange-50 transition"
          >
            SVG ダウンロード
          </button>
          <button
            onClick={printTemplate}
            className="px-5 py-2.5 border border-gray-300 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
          >
            A4印刷
          </button>
        </div>
      </div>
    </div>
  );
}
