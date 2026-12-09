#!/bin/bash
# IKI PALEG, VO RESYNTH v2 (v1 assembled 70.2s, too long; speed 2.4 REJECTED by Speko, max 2.0.
# Fix: punctuation smoothed em-dash -> comma in SPOKEN text only; tighter no-long-pause
# instruction. lines.txt keeps the exact naskah for align_words.py.
cd ~/workspace/cartoon-3d/iki-paleg-papua
mkdir -p voice/lines
FAST="Speak Indonesian FAST and energetic, like a fun-facts short-video narrator, quick pace, short natural pauses only, no pause longer than 0.2 seconds, speak continuously."
say() {
  local out="$1"; shift
  local text="$1"; shift
  local prompt="$1"; shift
  local speed="$1"
  python3 ~/workspace/custom-connectors/custom.speko/bin/speko_tts.py say --text "$text" --voice Puck --lang id --speed "$speed" --instructions "$prompt" --out "$out"
}
say voice/lines/l1.wav "Tau gak sih di Papua, ada suku yang motong jarinya sendiri kalau ada keluarga yang meninggal?!" "Speak Indonesian FAST and energetic. Put a HIGH, excited, emphatic intonation on 'Tau gak sih' and on 'motong jarinya' and 'keluarga yang meninggal', stress the surprising hook, then keep the fun-facts narrator pace." 2.0
sleep 9
say voice/lines/l2.wav "Namanya Iki Paleg, tradisi suku Dani di Lembah Baliem, Papua Pegunungan. Jari = keluarga, katanya." "$FAST" 2.0
sleep 9
say voice/lines/l3.wav "Ada yang nyeletuk, 'Nangis aja kali, ngapain motong jari?!' Ya elah, buat mereka, nangis doang itu belum cukup sedih." "Speak Indonesian FAST and playful, smug and teasing. Deliver the quoted sentence in a slightly mocking voice, then shrug it off smugly on the last word." 2.0
sleep 9
say voice/lines/l4.wav "Satu orang meninggal, satu ruas jari dipotong. Makin banyak yang pergi, makin banyak jari yang hilang." "Speak Indonesian FAST, amazed on the numbers, stress 'satu ruas' and 'makin banyak'. Triumphant on the last clause." 2.0
sleep 9
say voice/lines/l5.wav "Tunggu dulu, dipotong pakai apa? Pisau dapur? Gergaji?" "Speak Indonesian with a genuinely confused, rising intonation, a real 'wait, what?' beat, still quick and energetic." 2.0
sleep 9
say voice/lines/l6.wav "Pakai batu tajam, kadang cuma diikat tali sampai putus sendiri! Sakitnya katanya sengaja, biar duka itu kerasa di badan, bukan cuma di hati." "Speak Indonesian FAST, firm and delighted on 'sampai putus sendiri', a real tonal drop for the twist." 2.0
sleep 9
say voice/lines/l7.wav "Jari itu lambang keluarga: satu ruas hilang, satu keluarga pergi. Kayak pohon yang rantingnya patah tiap ada yang tiada." "Speak Indonesian FAST, warm and amused on the everyday analogy at the end." 2.0
sleep 9
say voice/lines/l8.wav "Yang paling sering melakukannya para ibu. Lukanya dibakar atau dikubur, katanya biar arwah tenang dan musibah nggak balik lagi." "Speak Indonesian FAST, matter-of-fact and respectful on the mothers, then warm on 'arwah tenang'." 2.0
sleep 9
say voice/lines/l9.wav "Tradisi ini sekarang mulai hilang, dilarang pemerintah, ditinggalkan gereja. Tapi di tangan para tetua, bekasnya masih kelihatan sampai hari ini." "Speak Indonesian FAST, wistful, stress 'tangan para tetua' and 'masih kelihatan', building to the re-hook." 2.0
sleep 9
say voice/lines/l10.wav "Di Papua, duka itu nggak cuma ditangisin, tapi dipotong, disimpan, dan dibawa seumur hidup. Gila kan? Beneran." "Speak Indonesian FAST and smug, ending cleanly and decisively on the final words, a callback to the hook, no trailing fade, no extra pause." 2.0
sleep 9
echo "--- synth done ---"
ls -la voice/lines/
