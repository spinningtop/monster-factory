// js/screenshot.js

export async function screenshotReport() {
  const el = document.getElementById('comic-container');
  if (!el) { alert('截图失败：找不到战报容器'); return; }
  try {
    const canvas = await html2canvas(el, {
      backgroundColor: '#0d0d0d',
      scale: 2,
      useCORS: true
    });
    const link = document.createElement('a');
    link.download = '怪兽对战战报.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (e) {
    alert('截图失败：' + e.message);
  }
}
