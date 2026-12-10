#!/bin/bash
# KOROWAI RUMAH POHON — VO synth via Speko (Google Puck), 10 lines, format ±60 detik.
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
say voice/lines/l1.wav "TAU GAK SIH kalau di Papua, ada rumah di atas pohon setinggi tiga puluh meter?!" "Speak Indonesian FAST and energetic. Put a HIGH, excited, emphatic intonation on 'TAU GAK SIH' and on 'tiga puluh meter' — stress the surprising hook — then keep the fun-facts narrator pace." 2.0
sleep 9
say voice/lines/l2.wav "Ini rumah suku Korowai, di hutan rawa tenggara Papua, seratus lima puluh kilometer dari Laut Arafura." "$FAST" 2.0
sleep 9
say voice/lines/l3.wav "Ada yang ngeledek, 'Ah, paling gubuk di dahan.' Bro, ini rumah beneran, isinya belasan orang." "Speak Indonesian FAST and playful, smug and teasing. Deliver the quoted sentence in a slightly mocking voice, then answer it smugly." 2.0
sleep 9
say voice/lines/l4.wav "Dunia luar baru kenal mereka tahun seribu sembilan ratus tujuh puluhan. Sebelum itu, hidup di atas pohon, titik." "Speak Indonesian FAST, amazed — stress 'tujuh puluhan' and land hard on 'titik'." 2.0
sleep 9
say voice/lines/l5.wav "Wait... ngapain tinggal setinggi itu? Naiknya aja udah olahraga ekstrem." "Speak Indonesian with a genuinely confused, rising intonation — a real 'wait, what?' beat — still quick and energetic." 2.0
sleep 9
say voice/lines/l6.wav "Soalnya di bawah isinya nyamuk, banjir, binatang buas, musuh, sampai roh jahat hutan malam. Di atas? Aman." "Speak Indonesian FAST, firm and delighted listing the dangers, then a smug drop on 'Aman' — a real tonal drop for the twist." 2.0
sleep 9
say voice/lines/l7.wav "Rumahnya nempel di pohon beringin raksasa, lantai kulit sagu, atap daun, naiknya lewat satu batang berlekuk. Apartemen, tapi tangganya sebatang kayu." "Speak Indonesian FAST, warm and amused on the everyday analogy at the end." 2.0
sleep 9
say voice/lines/l8.wav "Tapi yang tiga puluh meter itu pengecualian buat prestise. Rumah keluarga biasanya delapan sampai dua belas meter." "Speak Indonesian FAST, matter-of-fact and conspiratorial on 'pengecualian', then clear on the numbers." 2.0
sleep 9
say voice/lines/l9.wav "Delapan meter aja udah setinggi gedung empat lantai. Tanpa tangga beneran, tanpa lift, tiap hari." "Speak Indonesian FAST, wistful — stress 'empat lantai' and 'tiap hari' — building to the re-hook." 2.0
sleep 9
say voice/lines/l10.wav "Di Papua, rumah di atas pohon bukan buat gaya — itu benteng. Tangganya? Sebatang kayu doang." "Speak Indonesian FAST and smug, ending cleanly and decisively on the final words — a callback to the hook — no trailing fade, no extra pause." 2.0
sleep 9
echo "--- synth done ---"
ls -la voice/lines/
