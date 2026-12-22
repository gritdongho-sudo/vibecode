// 전체 화면(F 키 또는 F11)이면 html에 record 클래스를 붙여 녹화용 화면으로 바꾼다
function checkRecord() {
  const full = document.fullscreenElement || matchMedia('(display-mode:fullscreen)').matches || innerHeight >= screen.height - 1;
  document.documentElement.classList.toggle('record', !!full);
}
addEventListener('resize', checkRecord);
document.addEventListener('fullscreenchange', checkRecord);
checkRecord();
