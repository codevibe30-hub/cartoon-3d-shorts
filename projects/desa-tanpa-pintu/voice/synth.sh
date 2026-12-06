#!/bin/bash
# Desa Tanpa Pintu — VO synth via Speko (Google Puck), 10 lines, format ±60 detik.
cd ~/workspace/cartoon-3d/desa-tanpa-pintu
mkdir -p voice/lines
FAST="Speak Indonesian FAST and energetic, like a fun-facts short-video narrator — quick pace, short natural pauses only."
say() {
  local out="$1"; shift
  local text="$1"; shift
  local prompt="$1"
  python3 ~/workspace/custom-connectors/custom.speko/bin/speko_tts.py say --text "$text" --voice Puck --lang id --speed 1.0 --instructions "$prompt" --out "$out"
}
say voice/lines/l1.wav "Tau gak sih kalau di India ada desa yang rumahnya NOL pintu — nol kunci — selama 300 tahun!" "Speak Indonesian FAST and energetic. Put a HIGH, excited, emphatic intonation on 'Tau gak sih' and on 'NOL pintu' — stress the surprising hook — then keep the fun-facts narrator pace."
sleep 9
say voice/lines/l2.wav "Namanya Shani Shingnapur. Rumah, toko, kantor pos di sini cuma punya kusen — daun pintunya nggak pernah dipasang." "$FAST"
sleep 9
say voice/lines/l3.wav "Temanku ngeledek, 'Ah, paling malingnya kehabisan barang.' Hmm… dengerin dulu." "Speak Indonesian FAST and playful. Deliver the quoted sentence in a slightly teasing friend's voice, then shift to amused on the last clause."
sleep 9
say voice/lines/l4.wav "Ceritanya bermula 300 tahun lalu — gembala menemukan batu hitam di sungai, batunya berdarah, lalu Dewa Shani muncul dalam mimpi: 'Aku yang jaga desa ini.'" "Speak Indonesian FAST, mysterious and awestruck — a legend that gets stranger as it goes, landing the quoted promise warmly."
sleep 9
say voice/lines/l5.wav "Tunggu — jadi siapa pun bisa jalan masuk ke rumah orang… kapan aja?! Tanpa ketok, tanpa izin?!" "Speak Indonesian with a genuinely confused, rising intonation — a real 'wait, what?' beat — still quick and energetic."
sleep 9
say voice/lines/l6.wav "Bisa banget! Bahkan BANK di sini nggak pakai gembok — tahun 2011, UCO Bank buka cabang pertama di India tanpa kunci di pintu depannya!" "Speak Indonesian FAST and delighted — stress 'BANK' and 'tanpa kunci' as the twist punchline."
sleep 9
say voice/lines/l7.wav "Soalnya warga percaya, siapa yang mencuri bakal dihukum Dewa Shani — kayak punya satpam yang nggak pernah tidur." "Speak Indonesian FAST, warm and amused on the everyday analogy."
sleep 9
say voice/lines/l8.wav "Jujur aja — kotak amal kuilnya tetap dikunci, dan tahun 2010 pernah ada laporan pencurian dari mobil tamu. Tapi rumah-rumah? Tetap tanpa pintu." "Speak Indonesian FAST, honest and matter-of-fact on the nuance, then firm and proud on the last clause."
sleep 9
say voice/lines/l9.wav "Ribuan warga tinggal di sini, sebagian mulai pasang pintu… tapi tradisi 300 tahun ini belum mati." "Speak Indonesian FAST, reflective — a beat of respect for the tradition."
sleep 9
say voice/lines/l10.wav "Jadi kalau kamu tinggal di desa tanpa pintu — berani tidur nyenyak? Atau tetap pasang gembok duluan?" "Speak Indonesian FAST and warm, ending cleanly and decisively on the final words — a callback to the hook — no trailing fade, no extra pause."
sleep 9
echo "--- synth done ---"
ls -la voice/lines/
