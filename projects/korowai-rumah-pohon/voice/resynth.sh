#!/bin/bash
# TAIWAN STRUK LOTRE, VO RESYNTH v2 — re-synth pass if v1 assembles too long
# (Speko speed caps at 2.0, HTTP 400 above it). Fix: punctuation smoothed
# em-dash -> comma in SPOKEN text only; tighter no-long-pause instructions.
cd ~/workspace/cartoon-3d/korowai-rumah-pohon
mkdir -p voice/lines
FAST="Speak Indonesian FAST and energetic, like a fun-facts short-video narrator — quick pace, short natural pauses only."
say() {
  local out="$1"; shift
  local text="$1"; shift
  local prompt="$1"; shift
  local speed="$1"
  python3 ~/workspace/custom-connectors/custom.speko/bin/speko_tts.py say --text "$text" --voice Puck --lang id --speed "$speed" --instructions "$prompt" --out "$out"
}
say voice/lines/l1.wav "Struk belanja, kertas kecil yang biasanya lu remas dan buang. TAU GAK SIH kalau di Taiwan, struk itu bisa bikin lu jadi jutawan?!" "Speak Indonesian FAST and energetic. Put a HIGH, excited, emphatic intonation on 'TAU GAK SIH' and on 'jadi jutawan', stress the surprising hook, then keep the fun-facts narrator pace." 2.0
sleep 9
say voice/lines/l2.wav "Di Taiwan, tiap struk otomatis jadi tiket lotre. Nggak usah beli tiket, nggak usah daftar, struknya sendiri yang diundi." "$FAST" 2.0
sleep 9
say voice/lines/l3.wav "Kasirnya aja ngeledek, 'Bang, struk doang, buang aja kali!'" "Speak Indonesian FAST and playful, smug and teasing. Deliver the quoted sentence in a slightly mocking voice, then shrug it off smugly on the last word." 2.0
sleep 9
say voice/lines/l4.wav "Eh, tiap dua bulan, tanggal 25 bulan ganjil, Kementerian Keuangan Taiwan ngundi nomor struk se-negara." "Speak Indonesian FAST, amazed on the numbers, stress 'tiap dua bulan' and 'tanggal 25'. Triumphant on the last clause." 2.0
sleep 9
say voice/lines/l5.wav "Wait... hadiah utamanya? Sepuluh juta dolar Taiwan! Cocokin delapan angka di struk lu, langsung kaya." "Speak Indonesian with a genuinely confused, rising intonation, a real 'wait, what?' beat, still quick and energetic." 2.0
sleep 9
say voice/lines/l6.wav "Dan ini bukan dongeng, ada orang menang sepuluh juta dari struk fotokopi dua puluh tujuh dolar Taiwan!" "Speak Indonesian FAST, firm and delighted on 'bukan dongeng', a real tonal drop for the twist." 2.0
sleep 9
say voice/lines/l7.wav "Lima orang menang dari struk belanjaan 7-Eleven di undian yang sama. Kopi seratus tiga puluh sembilan dolar Taiwan berubah jadi sepuluh juta!" "Speak Indonesian FAST, warm and amused on the everyday analogy at the end." 2.0
sleep 9
say voice/lines/l8.wav "Rahasianya? Sistem jalan sejak 1951, biar toko nggak bisa ngumpetin pajak. Struk lu itu bukti, rakyat jadi auditor pajak, dibayar pakai hadiah lotre." "Speak Indonesian FAST, matter-of-fact and conspiratorial on 'ngumpetin pajak', then warm on 'auditor pajak'." 2.0
sleep 9
say voice/lines/l9.wav "Jadi lain kali lu dapat struk, jangan dibuang dulu. Siapa tau kertas kecil itu tiket lotre lu." "Speak Indonesian FAST, wistful, stress 'jangan dibuang dulu' and 'tiket lotre lu', building to the re-hook." 2.0
sleep 9
say voice/lines/l10.wav "Di Taiwan, struk bukan sampah, struk itu tiket lotre. Cek struk lu sekarang!" "Speak Indonesian FAST and smug, ending cleanly and decisively on the final words, a callback to the hook, no trailing fade, no extra pause." 2.0
sleep 9
echo "--- resynth done ---"
ls -la voice/lines/
