import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';
import { FiArrowLeft, FiShoppingCart } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { supabase } from '../lib/supabaseClient';
import ProductImage from '../components/ProductImage';

const ProductDetail = () => {
  const { productId } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [canReview, setCanReview] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [cartFeedback, setCartFeedback] = useState('');
  const [reviewFeedback, setReviewFeedback] = useState('');

  const ownReview = useMemo(
    () => reviews.find((review) => review.user_id === user?.id),
    [reviews, user?.id]
  );
  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + Number(review.rating), 0) / reviews.length
    : 0;
  const regularPrice = Number(product?.price ?? 0);
  const promoPrice = Number(product?.promo_price);
  const isPromo = Number.isFinite(promoPrice) && promoPrice > 0 && promoPrice < regularPrice;
  const currentPrice = isPromo ? promoPrice : regularPrice;
  const outOfStock = product?.stock != null && Number(product.stock) <= 0;
  const galleryImages = useMemo(() => {
    if (!product) return [];
    return [...new Set([
      product.image_url,
      ...(Array.isArray(product.additional_image_urls) ? product.additional_image_urls : []),
    ].filter((url) => typeof url === 'string' && url.trim()))].slice(0, 3);
  }, [product]);
  const selectedImageUrl = galleryImages[selectedImageIndex];

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data: productData, error: productError } = await supabase
        .from('products')
        .select('id, name, category, description, price, promo_price, stock, image_url, additional_image_urls')
        .eq('id', productId)
        .eq('is_active', true)
        .maybeSingle();

      if (productError) throw productError;
      if (!productData) {
        setProduct(null);
        setReviews([]);
        setCanReview(false);
        return;
      }

      const reviewFields = user
        ? 'id, rating, comment, created_at, user_id'
        : 'id, rating, comment, created_at';
      const { data: reviewData, error: reviewError } = await supabase
        .from('product_reviews')
        .select(reviewFields)
        .eq('product_id', productData.id)
        .order('created_at', { ascending: false });

      if (reviewError) throw reviewError;
      setProduct(productData);
      setReviews(reviewData ?? []);

      if (user) {
        const { data: purchaseData, error: purchaseError } = await supabase
          .from('order_items')
          .select('id, orders!inner(user_id, status)')
          .eq('product_id', productData.id)
          .eq('orders.user_id', user.id)
          .eq('orders.status', 'Selesai')
          .limit(1);

        if (purchaseError) throw purchaseError;
        setCanReview(Boolean(purchaseData?.length));
      } else {
        setCanReview(false);
      }
    } catch (loadError) {
      console.error('Gagal memuat detail produk:', loadError);
      setError(`Gagal memuat detail produk: ${loadError.message}`);
    } finally {
      setLoading(false);
    }
  }, [productId, user]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  useEffect(() => {
    setSelectedImageIndex(0);
  }, [productId]);

  useEffect(() => {
    if (ownReview) {
      setRating(Number(ownReview.rating));
      setComment(ownReview.comment ?? '');
    }
  }, [ownReview]);

  const handleAddToCart = () => {
    if (!product) return;
    const added = addToCart({ ...product, price: currentPrice });
    setCartFeedback(added ? `${product.name} ditambahkan ke keranjang.` : `Stok ${product.name} tidak mencukupi.`);
  };

  const submitReview = async (event) => {
    event.preventDefault();
    if (!user || !product) return;

    setError('');
    setReviewFeedback('');
    setSubmitting(true);
    try {
      const reviewQuery = ownReview
        ? supabase
          .from('product_reviews')
          .update({ rating, comment: comment.trim() })
          .eq('id', ownReview.id)
        : supabase
          .from('product_reviews')
          .insert({
            product_id: product.id,
            user_id: user.id,
            rating,
            comment: comment.trim(),
          });
      const { data, error: reviewError } = await reviewQuery
        .select('id, rating, comment, created_at, user_id')
        .single();

      if (reviewError) throw reviewError;
      setReviews((current) => [
        data,
        ...current.filter((review) => review.user_id !== user.id),
      ]);
      setReviewFeedback('Ulasan Anda berhasil disimpan.');
    } catch (submitError) {
      console.error('Gagal menyimpan ulasan:', submitError);
      setError(`Gagal menyimpan ulasan: ${submitError.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="grid min-h-[60vh] place-items-center font-semibold text-primary">Memuat detail produk...</div>;
  }

  if (error && !product) {
    return <div role="alert" className="mx-auto my-12 max-w-xl rounded-2xl bg-red-50 p-5 text-center text-red-700">{error}</div>;
  }

  if (!product) {
    return (
      <div className="mx-auto my-12 max-w-xl rounded-3xl border border-stone-100 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-extrabold text-stone-900">Produk tidak tersedia</h1>
        <p className="mt-2 text-sm text-stone-500">Produk mungkin sudah dihapus dari katalog.</p>
        <Link to="/" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 font-bold text-white hover:bg-orange-600">
          <FiArrowLeft /> Kembali ke menu
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf4] px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <Link to="/" className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-stone-600 transition hover:bg-orange-50 hover:text-primary">
          <FiArrowLeft /> Kembali ke menu
        </Link>

        <div className="mt-4 grid gap-6 lg:grid-cols-2 lg:gap-10">
          <div>
            <div className="relative h-72 overflow-hidden rounded-3xl bg-white shadow-sm sm:h-96">
              <ProductImage key={`${product.id}-${selectedImageUrl ?? 'fallback'}`} name={product.name} imageUrl={selectedImageUrl} className="h-full w-full" />
            {isPromo && <span className="absolute left-4 top-4 rounded-full bg-red-600 px-3 py-1.5 text-xs font-extrabold uppercase text-white shadow">Promo</span>}
            </div>
            {galleryImages.length > 1 && (
              <div className="mt-3 grid grid-cols-3 gap-3">
                {galleryImages.map((imageUrl, index) => (
                  <button
                    key={imageUrl}
                    type="button"
                    aria-label={`Tampilkan foto ${index + 1} dari ${galleryImages.length}`}
                    aria-pressed={selectedImageIndex === index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`overflow-hidden rounded-2xl border-2 transition ${selectedImageIndex === index ? 'border-primary shadow-md' : 'border-transparent opacity-75 hover:opacity-100'}`}
                  >
                    <img src={imageUrl} alt={`${product.name}, foto ${index + 1}`} loading="lazy" className="h-20 w-full object-cover sm:h-24" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <section className="rounded-3xl border border-stone-100 bg-white p-5 shadow-sm sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">{product.category}</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">{product.name}</h1>
            <div className="mt-4 flex items-center gap-2 text-sm">
              <span className="inline-flex items-center gap-1 font-bold text-amber-500"><FaStar /> {reviews.length ? averageRating.toFixed(1) : 'Baru'}</span>
              <span className="text-stone-400">·</span>
              <a href="#ulasan" className="font-medium text-stone-500 hover:text-primary">{reviews.length} ulasan</a>
            </div>
            <div className="mt-5">
              <p className="text-2xl font-extrabold text-primary">Rp {currentPrice.toLocaleString('id-ID')}</p>
              {isPromo && <p className="mt-1 text-sm font-medium text-stone-400 line-through">Rp {regularPrice.toLocaleString('id-ID')}</p>}
              {product.stock != null && <p className="mt-2 text-sm font-medium text-stone-500">{outOfStock ? 'Stok habis' : `Stok tersedia: ${product.stock}`}</p>}
            </div>
            <div className="mt-5 border-t border-stone-100 pt-5">
              <h2 className="text-sm font-bold text-stone-800">Deskripsi produk</h2>
              {product.description?.trim()
                ? <p className="mt-2 whitespace-pre-line text-sm leading-7 text-stone-600">{product.description}</p>
                : <p className="mt-2 text-sm text-stone-400">Deskripsi produk belum ditambahkan oleh admin.</p>}
            </div>
            <button type="button" disabled={outOfStock} onClick={handleAddToCart} className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-stone-300">
              <FiShoppingCart /> {outOfStock ? 'Stok habis' : 'Tambah ke keranjang'}
            </button>
            {cartFeedback && <p role="status" className="mt-3 text-sm font-medium text-emerald-700">{cartFeedback}</p>}
          </section>
        </div>

        <section id="ulasan" className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.7fr)]">
          <div className="rounded-3xl border border-stone-100 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Pengalaman pelanggan</p>
                <h2 className="mt-1 text-xl font-extrabold text-stone-900">Ulasan pembeli</h2>
              </div>
              {reviews.length > 0 && <span className="rounded-full bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-700">★ {averageRating.toFixed(1)} / 5</span>}
            </div>
            {reviews.length === 0 ? (
              <p className="py-10 text-center text-sm text-stone-500">Belum ada ulasan untuk produk ini.</p>
            ) : (
              <div className="mt-5 divide-y divide-stone-100">
                {reviews.map((review) => (
                  <article key={review.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-bold text-stone-800">{review.user_id === user?.id ? 'Ulasan Anda' : 'Pembeli terverifikasi'}</p>
                      <time className="text-xs text-stone-400" dateTime={review.created_at}>{new Date(review.created_at).toLocaleDateString('id-ID')}</time>
                    </div>
                    <div className="mt-1 flex gap-0.5 text-amber-500" aria-label={`${review.rating} dari 5 bintang`}>
                      {Array.from({ length: 5 }, (_, index) => <FaStar key={index} className={index < review.rating ? '' : 'text-stone-200'} />)}
                    </div>
                    {review.comment && <p className="mt-2 whitespace-pre-line text-sm leading-6 text-stone-600">{review.comment}</p>}
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-stone-100 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-lg font-extrabold text-stone-900">{ownReview ? 'Ubah ulasan' : 'Beri ulasan'}</h2>
            {!user ? (
              <p className="mt-3 text-sm leading-6 text-stone-500">
                Masuk dan selesaikan pesanan produk ini untuk memberikan ulasan.
                <Link to="/login" className="ml-1 font-bold text-primary hover:underline">Masuk</Link>
              </p>
            ) : !canReview && !ownReview ? (
              <p className="mt-3 text-sm leading-6 text-stone-500">Ulasan dapat diberikan setelah pesanan produk ini berstatus selesai.</p>
            ) : (
              <form onSubmit={submitReview} className="mt-4">
                <fieldset>
                  <legend className="text-sm font-semibold text-stone-700">Penilaian Anda</legend>
                  <div className="mt-2 flex gap-1">
                    {Array.from({ length: 5 }, (_, index) => {
                      const value = index + 1;
                      return (
                        <button key={value} type="button" aria-label={`${value} bintang`} aria-pressed={rating === value} onClick={() => setRating(value)} className="rounded p-1 text-2xl text-amber-500 hover:scale-110">
                          <FaStar className={value <= rating ? '' : 'text-stone-200'} />
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
                <label className="mt-4 grid gap-1.5 text-sm font-semibold text-stone-700">
                  Ceritakan pengalaman Anda (opsional)
                  <textarea rows="4" maxLength="1000" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Apa yang Anda sukai dari menu ini?" className="rounded-xl border border-stone-200 px-3 py-2.5 text-sm font-normal" />
                </label>
                <button type="submit" disabled={submitting} className="mt-4 min-h-11 w-full rounded-xl bg-primary px-4 font-bold text-white transition hover:bg-orange-600 disabled:opacity-60">
                  {submitting ? 'Menyimpan...' : ownReview ? 'Simpan perubahan' : 'Kirim ulasan'}
                </button>
              </form>
            )}
            {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
            {reviewFeedback && <p role="status" className="mt-3 text-sm text-emerald-700">{reviewFeedback}</p>}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProductDetail;
