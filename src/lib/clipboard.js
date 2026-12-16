export async function copyText(value) {
   try {
      await navigator.clipboard.writeText(value);
      return true;
   } catch {
      // Fallback for insecure contexts / older browsers
      try {
         const ta = document.createElement('textarea');
         ta.value = value;
         ta.setAttribute('readonly', '');
         ta.style.position = 'fixed';
         ta.style.opacity = '0';
         document.body.appendChild(ta);
         ta.select();
         const ok = document.execCommand('copy');
         ta.remove();
         return ok;
      } catch {
         return false;
      }
   }
}
