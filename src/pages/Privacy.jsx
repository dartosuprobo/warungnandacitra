import React from 'react';
import { Link } from 'react-router-dom';
import { useStoreSettings } from '../context/StoreSettingsContext';

const Privacy = () => {
  const { settings } = useStoreSettings();
  const whatsappNumber = String(settings.whatsapp_number ?? '').replace(/\D/g, '').replace(/^0/, '62');

  return (
    <article className="mx-auto my-8 max-w-3xl rounded-3xl border border-stone-100 bg-white p-5 shadow-sm sm:my-12 sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Informasi pelanggan</p>
      <h1 className="mt-2 text-3xl font-extrabold text-stone-900">Kebijakan Privasi</h1>
      <p className="mt-3 text-sm leading-6 text-stone-600">
        Halaman ini menjelaskan informasi yang digunakan saat Anda memakai situs {settings.store_name}.
      </p>

      <div className="mt-6 space-y-6 text-sm leading-6 text-stone-700">
        <section>
          <h2 className="font-bold text-stone-900">Informasi yang digunakan</h2>
          <p className="mt-1">Untuk akun dan pesanan, situs dapat memproses nama, nomor telepon, alamat, titik lokasi rumah yang Anda pilih, rincian menu, jumlah pesanan, dan status pesanan.</p>
        </section>
        <section>
          <h2 className="font-bold text-stone-900">Tujuan dan akses</h2>
          <p className="mt-1">Informasi tersebut digunakan untuk mengelola akun, menyiapkan pesanan, menghubungi pelanggan bila diperlukan, dan memperbarui antrean. Rincian pesanan hanya dapat dilihat oleh pemilik akun dan admin warung. Papan antrean publik menampilkan nomor dan status pesanan aktif, bukan nama atau alamat.</p>
        </section>
        <section>
          <h2 className="font-bold text-stone-900">Penyedia layanan</h2>
          <p className="mt-1">Situs menggunakan Supabase untuk autentikasi dan penyimpanan data, serta Vercel untuk penyajian situs. Jika Anda membuka tautan peta, Anda akan menuju layanan Google Maps dan tunduk pada kebijakan layanan tersebut.</p>
        </section>
        <section>
          <h2 className="font-bold text-stone-900">Pembayaran</h2>
          <p className="mt-1">Situs ini digunakan untuk membuat pesanan dan antrean. Pembayaran dilakukan langsung di warung; pembayaran QRIS belum tersedia melalui situs ini.</p>
        </section>
        <section>
          <h2 className="font-bold text-stone-900">Permintaan dan pertanyaan</h2>
          <p className="mt-1">Untuk pertanyaan atau permintaan terkait informasi akun dan pesanan, hubungi warung melalui WhatsApp.</p>
          {whatsappNumber && (
            <a
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-10 items-center rounded-full bg-emerald-50 px-4 font-bold text-emerald-800 hover:bg-emerald-100"
            >
              Hubungi {settings.store_name}
            </a>
          )}
        </section>
      </div>
      <Link to="/" className="mt-8 inline-block font-semibold text-primary hover:underline">Kembali ke menu</Link>
    </article>
  );
};

export default Privacy;
