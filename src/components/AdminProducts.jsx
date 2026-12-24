import React, { useCallback, useEffect, useState } from 'react';
import { FiArchive, FiImage, FiPlus, FiRotateCcw, FiSave } from 'react-icons/fi';
import { supabase } from '../lib/supabaseClient';
import ProductImage from './ProductImage';

const emptyDraft = {
  name: '',
  category: '',
  description: '',
  price: '',
  promo_price: '',
  stock: '',
  imageFiles: [],
};

const productFields = 'id, name, category, description, price, image_url, additional_image_urls, promo_price, is_active, stock';

const validatePrices = (product) => {
  const price = Number(product.price);
  const promoPrice = product.promo_price === '' || product.promo_price == null
    ? null
    : Number(product.promo_price);

  if (!Number.isFinite(price) || price <= 0) {
    throw new Error('Harga normal harus lebih besar dari Rp0.');
  }
  if (promoPrice != null && (!Number.isFinite(promoPrice) || promoPrice <= 0 || promoPrice >= price)) {
    throw new Error('Harga promo harus lebih besar dari Rp0 dan lebih rendah dari harga normal.');
  }

  return { price, promo_price: promoPrice };
};

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [draft, setDraft] = useState(emptyDraft);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [uploadingId, setUploadingId] = useState(null);
  const [changingStatusId, setChangingStatusId] = useState(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: queryError } = await supabase
        .from('products')
        .select(productFields)
        .order('is_active', { ascending: false })
        .order('name');

      if (queryError) throw queryError;
      setProducts(data ?? []);
    } catch (loadError) {
      console.error('Gagal memuat produk untuk pengaturan:', loadError);
      setError(`Gagal memuat produk: ${loadError.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const uploadImage = async (file) => {
    const extensionByType = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };
    const extension = extensionByType[file.type];
    if (!extension) throw new Error('Gunakan gambar berformat JPG, PNG, atau WebP.');
    if (file.size > 5 * 1024 * 1024) throw new Error('Ukuran gambar maksimal 5 MB.');

    const path = `products/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(path, file, { cacheControl: '3600', contentType: file.type });
    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from('product-images').getPublicUrl(path);
    return { path, url: data.publicUrl };
  };

  const uploadImages = async (files) => {
    const uploads = [];
    try {
      for (const file of files) {
        uploads.push(await uploadImage(file));
      }
      return uploads;
    } catch (uploadError) {
      const uploadedPaths = uploads.map((upload) => upload.path);
      if (uploadedPaths.length) {
        const { error: cleanupError } = await supabase.storage.from('product-images').remove(uploadedPaths);
        if (cleanupError) console.error('Gagal membersihkan foto produk yang belum terpakai:', cleanupError);
      }
      throw uploadError;
    }
  };

  const handleDraftChange = (event) => {
    const { name, value, files } = event.target;
    if (name === 'imageFiles') {
      const imageFiles = Array.from(files ?? []);
      if (imageFiles.length > 3) {
        setError('Pilih maksimal 3 foto untuk satu produk.');
        event.target.value = '';
        return;
      }
      setError('');
      setDraft((current) => ({ ...current, imageFiles }));
      return;
    }
    setDraft((current) => ({ ...current, [name]: value }));
  };

  const createProduct = async (event) => {
    event.preventDefault();
    setError('');
    setFeedback('');

    const name = draft.name.trim();
    const category = draft.category.trim();
    if (!name || !category) {
      setError('Nama dan kategori produk wajib diisi.');
      return;
    }

    let uploadedPaths = [];
    setCreating(true);
    try {
      const prices = validatePrices(draft);
      const stock = draft.stock === '' ? null : Number(draft.stock);
      if (stock != null && (!Number.isInteger(stock) || stock < 0)) throw new Error('Stok harus berupa bilangan bulat nol atau lebih.');
      const uploadedImages = await uploadImages(draft.imageFiles);
      uploadedPaths = uploadedImages.map((image) => image.path);
      const imageUrls = uploadedImages.map((image) => image.url);

      const { data, error: insertError } = await supabase
        .from('products')
        .insert({
          name,
          category,
          description: draft.description.trim(),
          ...prices,
          image_url: imageUrls[0] ?? null,
          additional_image_urls: imageUrls.slice(1),
          is_active: true,
          stock,
        })
        .select(productFields)
        .single();
      if (insertError) throw insertError;

      setProducts((current) => [...current, data].sort((a, b) => a.name.localeCompare(b.name)));
      setDraft(emptyDraft);
      setFeedback(`${name} berhasil ditambahkan.`);
    } catch (createError) {
      console.error('Gagal menambahkan produk:', createError);
      if (uploadedPaths.length) {
        const { error: cleanupError } = await supabase.storage.from('product-images').remove(uploadedPaths);
        if (cleanupError) console.error('Gagal membersihkan foto produk yang belum terpakai:', cleanupError);
      }
      setError(`Gagal menambahkan produk: ${createError.message}`);
    } finally {
      setCreating(false);
    }
  };

  const updateProductField = (productId, field, value) => {
    setProducts((current) => current.map((product) => (
      product.id === productId ? { ...product, [field]: value } : product
    )));
  };

  const saveProduct = async (product) => {
    setError('');
    setFeedback('');
    if (!product.name?.trim() || !product.category?.trim()) {
      setError('Nama dan kategori produk wajib diisi.');
      return;
    }
    setSavingId(product.id);
    try {
      const prices = validatePrices(product);
      const stock = product.stock === '' || product.stock == null ? null : Number(product.stock);
      if (stock != null && (!Number.isInteger(stock) || stock < 0)) throw new Error('Stok harus berupa bilangan bulat nol atau lebih.');
      const { data, error: updateError } = await supabase
        .from('products')
        .update({
          name: product.name.trim(),
          category: product.category.trim(),
          description: product.description?.trim() ?? '',
          ...prices,
          image_url: product.image_url || null,
          additional_image_urls: product.additional_image_urls ?? [],
          stock,
        })
        .eq('id', product.id)
        .select(productFields)
        .single();

      if (updateError) throw updateError;
      setProducts((current) => current.map((item) => (item.id === data.id ? data : item)));
      setFeedback(`${data.name} berhasil diperbarui.`);
    } catch (saveError) {
      console.error('Gagal menyimpan produk:', saveError);
      setError(`Gagal menyimpan ${product.name}: ${saveError.message}`);
    } finally {
      setSavingId(null);
    }
  };

  const uploadProductImages = async (product, files) => {
    if (!files.length) return;
    if (files.length > 3) {
      setError('Pilih maksimal 3 foto untuk satu produk.');
      return;
    }
    setError('');
    setFeedback('');
    setUploadingId(product.id);

    let uploadedPaths = [];
    try {
      const uploadedImages = await uploadImages(files);
      uploadedPaths = uploadedImages.map((image) => image.path);
      const imageUrls = uploadedImages.map((image) => image.url);
      const { error: updateError } = await supabase
        .from('products')
        .update({
          image_url: imageUrls[0],
          additional_image_urls: imageUrls.slice(1),
        })
        .eq('id', product.id);
      if (updateError) throw updateError;

      setProducts((current) => current.map((item) => (
        item.id === product.id
          ? { ...item, image_url: imageUrls[0], additional_image_urls: imageUrls.slice(1) }
          : item
      )));
      setFeedback(`Galeri foto ${product.name} berhasil diperbarui.`);
    } catch (uploadError) {
      console.error('Gagal mengunggah galeri foto menu:', uploadError);
      if (uploadedPaths.length) {
        const { error: cleanupError } = await supabase.storage.from('product-images').remove(uploadedPaths);
        if (cleanupError) console.error('Gagal membersihkan foto produk yang belum terpakai:', cleanupError);
      }
      setError(`Gagal memperbarui galeri foto ${product.name}: ${uploadError.message}`);
    } finally {
      setUploadingId(null);
    }
  };

  const toggleProductStatus = async (product) => {
    const isActive = !product.is_active;
    setError('');
    setFeedback('');
    setChangingStatusId(product.id);
    try {
      const { error: updateError } = await supabase
        .from('products')
        .update({ is_active: isActive })
        .eq('id', product.id);
      if (updateError) throw updateError;

      updateProductField(product.id, 'is_active', isActive);
      setFeedback(isActive ? `${product.name} aktif kembali.` : `${product.name} dihapus dari katalog.`);
    } catch (statusError) {
      console.error('Gagal mengubah status produk:', statusError);
      setError(`Gagal mengubah status ${product.name}: ${statusError.message}`);
    } finally {
      setChangingStatusId(null);
    }
  };

  return (
    <section className="rounded-3xl border border-stone-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Katalog</p>
        <h2 className="mt-1 text-xl font-extrabold text-stone-900">Kelola produk</h2>
        <p className="mt-1 text-sm text-stone-500">Produk yang dihapus dari katalog diarsipkan agar riwayat pesanan tetap utuh.</p>
      </div>

      <form onSubmit={createProduct} className="mb-6 grid gap-3 rounded-2xl bg-orange-50/70 p-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="grid gap-1 text-xs font-semibold text-stone-700">
          Nama produk
          <input name="name" value={draft.name} onChange={handleDraftChange} maxLength={100} required className="min-h-10 rounded-lg border border-stone-200 bg-white px-3 text-sm font-normal" />
        </label>
        <label className="grid gap-1 text-xs font-semibold text-stone-700">
          Kategori
          <input name="category" value={draft.category} onChange={handleDraftChange} maxLength={60} required placeholder="Contoh: Makanan" className="min-h-10 rounded-lg border border-stone-200 bg-white px-3 text-sm font-normal" />
        </label>
        <label className="grid gap-1 text-xs font-semibold text-stone-700">
          Harga normal (Rupiah)
          <input name="price" type="number" min="1" step="500" value={draft.price} onChange={handleDraftChange} required className="min-h-10 rounded-lg border border-stone-200 bg-white px-3 text-sm font-normal" />
        </label>
        <label className="grid gap-1 text-xs font-semibold text-stone-700">
          Harga promo (opsional)
          <input name="promo_price" type="number" min="1" step="500" value={draft.promo_price} onChange={handleDraftChange} placeholder="Kosongkan jika tidak promo" className="min-h-10 rounded-lg border border-stone-200 bg-white px-3 text-sm font-normal" />
        </label>
        <label className="grid gap-1 text-xs font-semibold text-stone-700">
          Stok (kosong = tidak dibatasi)
          <input name="stock" type="number" min="0" step="1" value={draft.stock} onChange={handleDraftChange} placeholder="Tidak dibatasi" className="min-h-10 rounded-lg border border-stone-200 bg-white px-3 text-sm font-normal" />
        </label>
        <label className="grid gap-1 text-xs font-semibold text-stone-700 sm:col-span-2 lg:col-span-3">
          Deskripsi produk (ditampilkan di halaman detail)
          <textarea name="description" rows="3" value={draft.description} onChange={handleDraftChange} maxLength={1000} placeholder="Tulis deskripsi menu untuk pelanggan" className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-normal" />
        </label>
        <label className="flex min-h-10 cursor-pointer items-center justify-center gap-2 self-end rounded-lg border border-dashed border-stone-300 bg-white px-3 text-sm font-semibold text-stone-700 transition hover:border-primary hover:bg-orange-50">
          <FiImage />
          {draft.imageFiles.length ? `${draft.imageFiles.length} foto dipilih` : 'Pilih hingga 3 foto (opsional)'}
          <input name="imageFiles" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleDraftChange} className="sr-only" />
        </label>
        <button type="submit" disabled={creating} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 font-bold text-white transition hover:bg-orange-600 disabled:opacity-60 sm:col-span-2 lg:col-span-3">
          <FiPlus />
          {creating ? 'Menambahkan...' : 'Tambah produk'}
        </button>
      </form>

      {loading ? (
        <p className="py-8 text-center text-stone-500">Memuat daftar produk...</p>
      ) : products.length === 0 && !error ? (
        <p className="py-8 text-center text-stone-500">Belum ada produk. Tambahkan produk pertama melalui formulir di atas.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <article key={product.id} className={`overflow-hidden rounded-2xl border border-stone-200 ${product.is_active ? '' : 'opacity-75'}`}>
              <ProductImage name={product.name} imageUrl={product.image_url} className="h-40 w-full" />
              <div className="space-y-3 p-4">
                <p className="text-xs font-medium text-stone-500">
                  {(product.image_url ? 1 : 0) + (product.additional_image_urls?.length ?? 0)} dari 3 foto tersimpan.
                </p>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-stone-900">{product.name}</h3>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${product.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-600'}`}>
                    {product.is_active ? 'Aktif' : 'Diarsipkan'}
                  </span>
                </div>
                <label className="grid gap-1 text-xs font-semibold text-stone-600">
                  Nama produk
                  <input value={product.name} onChange={(event) => updateProductField(product.id, 'name', event.target.value)} className="min-h-10 rounded-lg border border-stone-200 px-3 text-sm font-normal text-stone-800" />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="grid gap-1 text-xs font-semibold text-stone-600">
                    Kategori
                    <input value={product.category ?? ''} onChange={(event) => updateProductField(product.id, 'category', event.target.value)} className="min-h-10 rounded-lg border border-stone-200 px-3 text-sm font-normal text-stone-800" />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-stone-600">
                    Harga normal
                    <input type="number" min="1" step="500" value={product.price} onChange={(event) => updateProductField(product.id, 'price', event.target.value)} className="min-h-10 rounded-lg border border-stone-200 px-3 text-sm font-normal text-stone-800" />
                  </label>
                </div>
                <label className="grid gap-1 text-xs font-semibold text-stone-600">
                  Stok (kosong = tidak dibatasi)
                  <input type="number" min="0" step="1" value={product.stock ?? ''} onChange={(event) => updateProductField(product.id, 'stock', event.target.value)} placeholder="Tidak dibatasi" className="min-h-10 rounded-lg border border-stone-200 px-3 text-sm font-normal text-stone-800" />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-stone-600">
                  Deskripsi produk (ditampilkan di halaman detail)
                  <textarea rows="3" maxLength="1000" value={product.description ?? ''} onChange={(event) => updateProductField(product.id, 'description', event.target.value)} placeholder="Belum ada deskripsi" className="rounded-lg border border-stone-200 px-3 py-2 text-sm font-normal text-stone-800" />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-stone-600">
                  Harga promo (opsional)
                  <input
                    type="number"
                    min="1"
                    step="500"
                    placeholder="Kosongkan jika tidak promo"
                    value={product.promo_price ?? ''}
                    onChange={(event) => updateProductField(product.id, 'promo_price', event.target.value)}
                    className="min-h-10 rounded-lg border border-stone-200 px-3 text-sm font-normal text-stone-800"
                  />
                </label>
                <label className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-stone-300 px-3 text-sm font-semibold text-stone-700 transition hover:border-primary hover:bg-orange-50">
                  <FiImage />
                  {uploadingId === product.id ? 'Mengunggah galeri...' : 'Ganti galeri (hingga 3 foto)'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploadingId === product.id}
                    onChange={(event) => {
                      void uploadProductImages(product, Array.from(event.target.files ?? []));
                      event.target.value = '';
                    }}
                    className="sr-only"
                  />
                </label>
                <p className="text-xs text-stone-500">Memilih foto baru akan mengganti seluruh galeri produk ini.</p>
                <button
                  type="button"
                  onClick={() => saveProduct(product)}
                  disabled={savingId === product.id || uploadingId === product.id || changingStatusId === product.id}
                  className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-white transition hover:bg-orange-600 disabled:opacity-60"
                >
                  <FiSave />
                  {savingId === product.id ? 'Menyimpan...' : 'Simpan perubahan'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleProductStatus(product)}
                  disabled={savingId === product.id || uploadingId === product.id || changingStatusId === product.id}
                  className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-stone-200 px-4 text-sm font-semibold text-stone-700 transition hover:bg-stone-50 disabled:opacity-60"
                >
                  {product.is_active ? <FiArchive /> : <FiRotateCcw />}
                  {changingStatusId === product.id ? 'Memproses...' : product.is_active ? 'Hapus dari katalog' : 'Aktifkan kembali'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {(error || feedback) && (
        <p role={error ? 'alert' : 'status'} className={`mt-4 text-sm ${error ? 'text-red-700' : 'text-emerald-700'}`}>
          {error || feedback}
        </p>
      )}
    </section>
  );
};

export default AdminProducts;
