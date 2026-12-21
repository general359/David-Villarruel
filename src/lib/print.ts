export function saveFile(filename: string, contents: string, type = 'text/html') {
  const url = URL.createObjectURL(new Blob([contents], { type: type + ';charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function printFile(html: string) {
  const frame = document.createElement('iframe');
  frame.title = 'Print';
  frame.style.cssText = 'position:fixed;bottom:0;left:0;width:1px;height:1px;border:0';
  frame.onload = () => {
    const sheet = frame.contentWindow;
    if (!sheet) return;
    sheet.onafterprint = () => frame.remove();
    sheet.print();
  };
  frame.srcdoc = html;
  document.body.append(frame);
}
