import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-24">
      <p className="font-mono text-xs text-[#76766e]">[404]</p>
      <h1 className="mt-2 text-3xl font-medium tracking-tight text-[#141414]">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-2 text-sm text-[#666660]">
        Room atau halaman yang kamu cari tidak tersedia.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-full bg-[#141414] px-6 py-2.5 text-xs font-semibold text-[#f2f1eb] hover:bg-[#333333]"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
