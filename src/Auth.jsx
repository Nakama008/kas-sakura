import { useState } from 'react';
import { supabase } from './supabaseClient';
import { Upload, LogIn, UserPlus } from 'lucide-react';

export default function Auth() {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [namaIc, setNamaIc] = useState('');
  const [noWa, setNoWa] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [buktiFile, setBuktiFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const cleanUname = username.trim().toLowerCase();
      const { error } = await supabase.auth.signInWithPassword({
        email: `${cleanUname}@sakura.fam`,
        password,
      });
      if (error) throw new Error('Username atau kata sandi salah, atau akun belum di-ACC Admin.');
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const cleanUname = username.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,30}$/.test(cleanUname)) {
      return alert('Username harus 3–30 karakter (huruf kecil, angka, titik, _, atau -).');
    }
    if (password.length < 8) return alert('Kata sandi minimal 8 karakter.');

    // VALIDASI WAJIB UPLOAD BUKTI BAYAR ADMINISTRASI
    if (!buktiFile) {
      return alert('Harap unggah foto Bukti Bayar Administrasi terlebih dahulu!');
    }

    setLoading(true);
    try {
      const { data: exist } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', cleanUname)
        .maybeSingle();
      if (exist) throw new Error('Username sudah terdaftar, pilih username lain.');

      const ext = buktiFile.name.split('.').pop();
      const fileName = `reg_${cleanUname}_${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('bukti-kas')
        .upload(fileName, buktiFile);
      if (upErr) throw upErr;

      const { data: urlData } = supabase.storage.from('bukti-kas').getPublicUrl(fileName);
      const buktiUrl = urlData.publicUrl;

      const { data: authData, error: signUpErr } = await supabase.auth.signUp({
        email: `${cleanUname}@sakura.fam`,
        password,
      });
      if (signUpErr) throw signUpErr;

      if (authData?.user) {
        const { error: profErr } = await supabase.from('profiles').insert({
          id: authData.user.id,
          username: cleanUname,
          nama_ic: namaIc.trim(),
          no_wa: noWa.trim(),
          role: 'member',
          status: 'pending',
          bukti_admin_url: buktiUrl,
          keterangan_bukti: keterangan.trim(),
        });
        if (profErr) throw profErr;
      }

      await supabase.auth.signOut();
      alert('Pendaftaran berhasil! Silakan tunggu persetujuan (ACC) dari Admin 🌸S A K U R A🌸.');
      setIsRegister(false);
      setPassword('');
      setBuktiFile(null);
    } catch (err) {
      alert('Gagal daftar: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c080b] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#150e13] border border-[#ff5fa2]/35 rounded-3xl p-6 sm:p-8 shadow-[0_0_40px_rgba(255,95,162,0.18)]">
        <div className="text-center mb-6">
          <img
            src="/icon-512.png"
            alt="Logo SAKURA"
            className="w-20 h-20 rounded-2xl object-cover mx-auto mb-3 border-2 border-[#ff5fa2] shadow-[0_0_25px_rgba(255,95,162,0.6)]"
          />
          <h1 className="text-xl font-black tracking-wider text-white">
            🌸<span className="text-[#ff7eb6]">S A K U R A</span>🌸
          </h1>
          <p className="text-[11px] font-extrabold tracking-[0.26em] text-[#ff5fa2] uppercase mt-1">
            BLOOM TO CONQUER
          </p>
          <p className="text-xs text-zinc-400 mt-2">Sistem Kas & Brankas Keluarga</p>
        </div>

        <div className="grid grid-cols-2 gap-2 bg-[#0c080b] p-1.5 rounded-2xl border border-pink-500/15 mb-6">
          <button
            type="button"
            onClick={() => setIsRegister(false)}
            className={`py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
              !isRegister ? 'bg-[#ff5fa2] text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" /> MASUK
          </button>
          <button
            type="button"
            onClick={() => setIsRegister(true)}
            className={`py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
              isRegister ? 'bg-[#ff5fa2] text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" /> DAFTAR BARU
          </button>
        </div>

        {!isRegister ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1.5">Username</label>
              <input
                type="text"
                required
                placeholder="Masukkan username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-[#1d131a] border border-pink-500/20 focus:border-[#ff5fa2] rounded-xl px-4 py-3 text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1.5">Kata Sandi</label>
              <input
                type="password"
                required
                placeholder="Masukkan kata sandi"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#1d131a] border border-pink-500/20 focus:border-[#ff5fa2] rounded-xl px-4 py-3 text-sm text-white outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#ff5fa2] hover:bg-[#ff79b0] text-black font-black text-sm py-3.5 rounded-xl shadow-[0_0_20px_rgba(255,95,162,0.5)] transition cursor-pointer"
            >
              {loading ? 'MEMPROSES...' : 'MASUK KE 🌸S A K U R A🌸'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">Nama IC</label>
              <input
                type="text"
                required
                placeholder="Contoh: Sakura Hana"
                value={namaIc}
                onChange={(e) => setNamaIc(e.target.value)}
                className="w-full bg-[#1d131a] border border-pink-500/20 focus:border-[#ff5fa2] rounded-xl px-4 py-2.5 text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">Username Login</label>
              <input
                type="text"
                required
                placeholder="Huruf kecil tanpa spasi"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-[#1d131a] border border-pink-500/20 focus:border-[#ff5fa2] rounded-xl px-4 py-2.5 text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">Nomor WhatsApp</label>
              <input
                type="tel"
                required
                placeholder="08xxxxxxxxxx"
                value={noWa}
                onChange={(e) => setNoWa(e.target.value)}
                className="w-full bg-[#1d131a] border border-pink-500/20 focus:border-[#ff5fa2] rounded-xl px-4 py-2.5 text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">Kata Sandi</label>
              <input
                type="password"
                minLength={8}
                required
                placeholder="Minimal 8 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#1d131a] border border-pink-500/20 focus:border-[#ff5fa2] rounded-xl px-4 py-2.5 text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">
                Bukti Bayar Administrasi <span className="text-red-400">* (Wajib)</span>
              </label>
              <label
                className={`flex items-center justify-center gap-2 border border-dashed rounded-xl p-3 cursor-pointer bg-[#1d131a]/60 text-xs transition ${
                  buktiFile
                    ? 'border-emerald-500/60 text-emerald-300'
                    : 'border-pink-500/40 hover:border-[#ff5fa2] text-zinc-300'
                }`}
              >
                <Upload className="w-4 h-4 text-[#ff5fa2] shrink-0" />
                <span className="truncate">
                  {buktiFile ? buktiFile.name : 'Pilih foto bukti bayar administrasi'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setBuktiFile(e.target.files[0])}
                />
              </label>
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">Catatan Tambahan</label>
              <input
                type="text"
                placeholder="Keterangan untuk Admin (opsional)"
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                className="w-full bg-[#1d131a] border border-pink-500/20 focus:border-[#ff5fa2] rounded-xl px-4 py-2.5 text-sm text-white outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#ff5fa2] hover:bg-[#ff79b0] text-black font-black text-sm py-3 rounded-xl shadow-[0_0_20px_rgba(255,95,162,0.5)] transition cursor-pointer"
            >
              {loading ? 'MENDAFTAR...' : 'KIRIM PENDAFTARAN'}
            </button>
          </form>
        )}

        <div className="mt-5 pt-4 border-t border-pink-500/15 text-center">
          <p className="text-[11px] text-zinc-400 mb-2">
            Sudah daftar atau butuh konfirmasi ACC Admin?
          </p>
          <a
            href="https://chat.whatsapp.com/LQytxjrjmyB70mgTHKknpl"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 w-full bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 font-bold text-xs py-3 rounded-xl transition"
          >
            Masuk Grup WhatsApp 🌸S A K U R A🌸
          </a>
        </div>
      </div>
    </div>
  );
}