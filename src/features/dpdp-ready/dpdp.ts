export type DpdpTabId = 'audit' | 'banner' | 'notice' | 'dsr'
export type BannerPosition = 'bottom-right' | 'bottom'
export type DsrMode = 'mailto' | 'whatsapp' | 'webhook'

export interface AuditItem {
  id: string
  title: string
  desc: string
  weight: number
  fix: string
}

export const AUDIT_ITEMS: AuditItem[] = [
  { id: 'notice', title: 'Published DPDP-aligned Privacy Notice', desc: 'Clear description of what personal data is collected, why, and how to contact you.', weight: 15, fix: 'Generate and publish your Privacy Notice (Tab 3).' },
  { id: 'consent', title: 'Explicit Consent Banner before non-essential tracking', desc: 'No pre-ticked boxes; users can accept or reject clearly.', weight: 15, fix: 'Add the multilingual Consent Banner script (Tab 2).' },
  { id: 'lang', title: 'Notice available in English + relevant Indian language', desc: 'Accessible wording for users preferring Hindi or regional languages.', weight: 10, fix: 'Enable the language switcher in your Consent Banner (Tab 2).' },
  { id: 'dsr', title: 'Customer Data Request / Erasure Form', desc: 'Easy way to request access, correction, deletion, or withdraw consent.', weight: 15, fix: 'Publish a standalone Data Request Form (Tab 4).' },
  { id: 'grievance', title: 'Published Grievance / Privacy Contact Email', desc: 'Monitored email or officer contact clearly visible in the footer and notice.', weight: 10, fix: 'Add a monitored privacy@ email in your Privacy Notice & footer.' },
  { id: 'inventory', title: 'Basic Personal Data Map (where data lives)', desc: 'List of sheets, CRMs, billing tools, and forms holding customer phone/email.', weight: 10, fix: 'List every form, CRM, and spreadsheet that stores customer data.' },
  { id: 'retention', title: 'Defined Data Retention & Deletion Policy', desc: 'Purge old leads and inactive records once the stated purpose ends.', weight: 10, fix: 'Set a retention window (e.g., 24 months) and schedule periodic cleanup.' },
  { id: 'security', title: 'HTTPS, Access Controls & Backups', desc: 'Strong passwords/2FA on admin panels, SSL enabled, role-based access.', weight: 5, fix: 'Turn on 2FA and restrict Excel/CRM access to authorized staff only.' },
  { id: 'vendors', title: 'List of Third-Party Processors', desc: 'Known list of hosting, payment, analytics, and messaging vendors.', weight: 5, fix: 'Document vendors (Razorpay, Cloudflare, WhatsApp API, etc.) in Tab 3.' },
  { id: 'breach', title: 'Internal Breach Response Plan', desc: 'Clear steps for who investigates and notifies affected users if data leaks.', weight: 5, fix: 'Write a 1-page contact & escalation SOP for security incidents.' },
]

export const LANG_PACK: Record<
  string,
  { label: string; title: string; body: string; link: string; accept: string; reject: string }
> = {
  en: {
    label: 'English',
    title: 'Your Privacy Choice',
    body: '{brand} uses personal data for {purposes}. Read our',
    link: 'Privacy Notice',
    accept: 'Accept',
    reject: 'Essential Only',
  },
  hi: {
    label: 'हिन्दी',
    title: 'आपकी गोपनीयता पसंद',
    body: '{brand} आपके डेटा का उपयोग {purposes} के लिए करता है। कृपया हमारा',
    link: 'गोपनीयता नोटिस पढ़ें',
    accept: 'स्वीकार करें',
    reject: 'केवल आवश्यक',
  },
  mr: {
    label: 'मराठी',
    title: 'तुमची गोपनीयता निवड',
    body: '{brand} तुमचा डेटा {purposes} साठी वापरते. आमची',
    link: 'गोपनीयता सूचना पहा',
    accept: 'मान्य करा',
    reject: 'फक्त आवश्यक',
  },
  bn: {
    label: 'বাংলা',
    title: 'আপনার গোপনীয়তা পছন্দ',
    body: '{brand} আপনার ডেটা {purposes} এর জন্য ব্যবহার করে। আমাদের',
    link: 'গোপনীয়তা বিজ্ঞপ্তি পড়ুন',
    accept: 'সম্মত',
    reject: 'শুধু প্রয়োজনীয়',
  },
  ta: {
    label: 'தமிழ்',
    title: 'உங்கள் தனியுரிமை விருப்பம்',
    body: '{brand} உங்கள் தரவை {purposes} க்காகப் பயன்படுத்துகிறது. எங்கள்',
    link: 'தனியுரிமை அறிவிப்பைப் படிக்கவும்',
    accept: 'ஏற்கிறேன்',
    reject: 'அவசியமானவை மட்டும்',
  },
  te: {
    label: 'తెలుగు',
    title: 'మీ గోప్యతా ఎంపిక',
    body: '{brand} మీ డేటాను {purposes} కోసం ఉపయోగిస్తుంది. మా',
    link: 'గోప్యతా నోటీసు చదవండి',
    accept: 'అంగీకరించు',
    reject: 'అవసరమైనవి మాత్రమే',
  },
  kn: {
    label: 'ಕನ್ನಡ',
    title: 'ನಿಮ್ಮ ಗೌಪ್ಯತಾ ಆಯ್ಕೆ',
    body: '{brand} ನಿಮ್ಮ ಡೇಟಾವನ್ನು {purposes} ಗಾಗಿ ಬಳಸುತ್ತದೆ. ನಮ್ಮ',
    link: 'ಗೌಪ್ಯತಾ ಸೂಚನೆಯನ್ನು ಓದಿ',
    accept: 'ಒಪ್ಪಿಕೊಳ್ಳಿ',
    reject: 'ಅಗತ್ಯವಿರುವವು ಮಾತ್ರ',
  },
  ml: {
    label: 'മലയാളം',
    title: 'നിങ്ങളുടെ സ്വകാര്യതാ തിരഞ്ഞെടുപ്പ്',
    body: '{brand} നിങ്ങളുടെ ഡാറ്റ {purposes} ആവശ്യങ്ങൾക്കായി ഉപയോഗിക്കുന്നു. ഞങ്ങളുടെ',
    link: 'സ്വകാര്യതാ അറിയിപ്പ് വായിക്കുക',
    accept: 'അംഗീകരിക്കുക',
    reject: 'അത്യാവശ്യമുള്ളവ മാത്രം',
  },
  gu: {
    label: 'ગુજરાતી',
    title: 'તમારી ગોપનીયતા પસંદગી',
    body: '{brand} તમારા ડેટાનો ઉપયોગ {purposes} માટે કરે છે. અમારી',
    link: 'ગોપનીયતા સૂચના વાંચો',
    accept: 'સ્વીકારો',
    reject: 'માત્ર જરૂરી',
  },
  pa: {
    label: 'ਪੰਜਾਬੀ',
    title: 'ਤੁਹਾਡੀ ਗੋਪਨੀਯਤਾ ਚੋਣ',
    body: '{brand} ਤੁਹਾਡੇ ਡੇਟਾ ਦੀ ਵਰਤੋਂ {purposes} ਲਈ ਕਰਦਾ ਹੈ। ਸਾਡੀ',
    link: 'ਗੋਪਨੀਯਤਾ ਸੂਚਨਾ ਪੜ੍ਹੋ',
    accept: 'ਮਨਜ਼ੂਰ ਕਰੋ',
    reject: 'ਸਿਰਫ਼ ਜ਼ਰੂਰੀ',
  },
}

export const DATA_FIELD_OPTIONS = [
  'Full name',
  'Phone / WhatsApp number',
  'Email address',
  'Postal / delivery address',
  'Payment / billing metadata',
  'IP address & browser cookies',
]

export function escHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function safeHexColor(val: string, fallback = '#4f46e5'): string {
  const clean = val.trim()
  return /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(clean) ? clean : fallback
}

function safePolicyHref(raw: string): string {
  const clean = raw.trim()
  if (!clean || /[\s\u0000-\u001F]/.test(clean)) return '/privacy-policy'
  if (clean.startsWith('/') || /^https?:\/\//i.test(clean)) return clean
  return '/privacy-policy'
}

function safeScriptJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

export function buildBannerSnippet(input: {
  brand: string
  policy: string
  defaultLang: string
  position: BannerPosition
  accent: string
  switcher: boolean
  purposes: string
  saveLog: boolean
}): string {
  const accent = safeHexColor(input.accent)
  const cfg = safeScriptJson({
    brand: input.brand.trim() || 'Our Website',
    policy: safePolicyHref(input.policy),
    defaultLang: input.defaultLang,
    position: input.position,
    accent,
    switcher: input.switcher,
    purposes: input.purposes.trim() || 'essential features and analytics',
    saveLog: input.saveLog,
  })
  const dict = safeScriptJson(LANG_PACK)

  return `<!-- DPDP Ready Multilingual Consent Banner + GA4/Meta Gating (cleandevtools.com/tools/dpdp-ready) -->
<!-- Optional: Place before gtag.js to deny analytics by default until consent -->
<!-- <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});</script> -->
<script>
(function(){
  var KEY='dpdp_consent_v1',CFG=${cfg},DICT=${dict};
  var lang=CFG.defaultLang;
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function applySignals(choice){
    var granted=choice==='accepted';
    if(typeof window.gtag==='function'){
      window.gtag('consent','update',{
        analytics_storage:granted?'granted':'denied',
        ad_storage:granted?'granted':'denied',
        ad_user_data:granted?'granted':'denied',
        ad_personalization:granted?'granted':'denied'
      });
    }
    if(typeof window.fbq==='function'){window.fbq('consent',granted?'grant':'revoke');}
    window.dispatchEvent(new CustomEvent('dpdp:consent',{detail:{choice:choice,lang:lang}}));
  }
  function showManageBtn(){
    if(!CFG.saveLog||document.getElementById('dpdp-manage-btn'))return;
    var btn=document.createElement('button');
    btn.id='dpdp-manage-btn';
    btn.type='button';
    btn.textContent='Privacy / Consent';
    btn.style.cssText='position:fixed;left:12px;bottom:12px;z-index:99998;font-family:system-ui,sans-serif;font-size:11px;font-weight:600;padding:5px 10px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;cursor:pointer;box-shadow:0 2px 8px rgba(15,23,42,.12);';
    btn.onclick=function(){btn.remove();openBanner();};
    document.body.appendChild(btn);
  }
  function openBanner(){
    if(document.getElementById('dpdp-consent-banner'))return;
    var box=document.createElement('div');
    box.id='dpdp-consent-banner';
    var isFull=CFG.position==='bottom';
    box.style.cssText='position:fixed;z-index:99999;font-family:system-ui,sans-serif;background:#fff;color:#0f172a;border:1px solid #cbd5e1;box-shadow:0 12px 32px rgba(15,23,42,.18);padding:14px 16px;font-size:13px;line-height:1.45;'
      +(isFull?'left:0;right:0;bottom:0;border-radius:0;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;':'right:16px;bottom:16px;max-width:360px;border-radius:12px;');
    function save(choice){
      if(CFG.saveLog){try{localStorage.setItem(KEY,JSON.stringify({choice:choice,lang:lang,ts:new Date().toISOString()}));}catch(e){}}
      box.remove();
      applySignals(choice);
      showManageBtn();
    }
    function render(){
      var t=DICT[lang]||DICT.en;
      var msg=esc(t.body).replace('{brand}','<strong>'+esc(CFG.brand)+'</strong>').replace('{purposes}',esc(CFG.purposes));
      var opts=Object.keys(DICT).map(function(k){return '<option value="'+k+'"'+(k===lang?' selected':'')+'>'+DICT[k].label+'</option>';}).join('');
      box.innerHTML='<div style="flex:1;min-width:220px;"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;"><strong>'+t.title+'</strong>'
        +(CFG.switcher?'<select id="dpdp-lang-sel" style="font-size:11px;padding:2px 4px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;color:#0f172a;">'+opts+'</select>':'')
        +'</div><div>'+msg+' <a href="'+esc(CFG.policy)+'" style="color:'+CFG.accent+';font-weight:600;">'+t.link+'</a>.</div></div>'
        +'<div style="display:flex;gap:8px;margin-top:'+(isFull?'0':'10px')+';"><button id="dpdp-reject" style="flex:1;padding:7px 12px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;border-radius:8px;font-weight:600;cursor:pointer;">'+t.reject+'</button>'
        +'<button id="dpdp-accept" style="flex:1;padding:7px 12px;border:none;background:'+CFG.accent+';color:#fff;border-radius:8px;font-weight:600;cursor:pointer;">'+t.accept+'</button></div>';
      var sel=box.querySelector('#dpdp-lang-sel');
      if(sel)sel.onchange=function(){lang=sel.value;render();};
      box.querySelector('#dpdp-accept').onclick=function(){save('accepted');};
      box.querySelector('#dpdp-reject').onclick=function(){save('essential_only');};
    }
    render();
    document.body.appendChild(box);
  }
  try{
    var saved=localStorage.getItem(KEY);
    if(saved){
      var parsed=JSON.parse(saved);
      if(parsed&&parsed.choice){applySignals(parsed.choice);showManageBtn();return;}
    }
  }catch(e){}
  openBanner();
})();
</script>`
}

export function buildNoticeMarkdown(d: {
  company: string
  domain: string
  email: string
  retention: string
  address: string
  purpose: string
  processors: string
  fields: string[]
  date: string
}): string {
  const fields = d.fields.length ? d.fields : ['Contact information provided by you']
  return `# Privacy Notice — ${d.company}

**Effective Date:** ${d.date} | **Website:** ${d.domain}

${d.company} (${d.address}) respects your privacy and handles digital personal data transparently in alignment with India's Digital Personal Data Protection (DPDP) Act, 2023.

## 1. Personal Data We Collect
${fields.map((f) => `- ${f}`).join('\n')}

## 2. Purpose of Processing
${d.purpose}

## 3. Consent & Withdrawal
Where processing relies on consent, you may withdraw your consent at any time by emailing **${d.email}** or using our Data Request Form.

## 4. Third-Party Processors
We may share limited data with trusted service providers strictly to operate our service: ${d.processors}.

## 5. Retention & Safeguards
Retention window: **${d.retention}**. We apply reasonable safeguards (HTTPS, access controls, backups) to protect personal data.

## 6. Your Rights as a Data Principal
- Request access to a summary of personal data held about you.
- Request correction or updating of inaccurate data.
- Request erasure of personal data no longer required for the stated purpose.
- Raise a grievance with our contact below.

## 7. Grievance & Contact
- **Email:** ${d.email}
- **Address:** ${d.address}

*Note: Technical starter template — review with a qualified legal advisor for statutory legal compliance.*`
}

export function buildNoticeHtmlFile(d: {
  company: string
  domain: string
  email: string
  retention: string
  address: string
  purpose: string
  processors: string
  fields: string[]
  date: string
}): string {
  const fields = d.fields.length ? d.fields : ['Contact information provided by you']
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Privacy Notice — ${escHtml(d.company)}</title>
<style>body{font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;line-height:1.65;color:#0f172a}h1{margin-bottom:6px}h2{margin-top:24px;font-size:1.15rem}a{color:#4f46e5}</style>
</head>
<body>
<h1>Privacy Notice — ${escHtml(d.company)}</h1>
<p><strong>Effective Date:</strong> ${escHtml(d.date)} | <strong>Website:</strong> ${escHtml(d.domain)}</p>
<p>${escHtml(d.company)} (${escHtml(d.address)}) respects your privacy and handles digital personal data transparently in alignment with India's Digital Personal Data Protection (DPDP) Act, 2023.</p>
<h2>1. Personal Data We Collect</h2>
<ul>${fields.map((f) => `<li>${escHtml(f)}</li>`).join('')}</ul>
<h2>2. Purpose of Processing</h2>
<p>${escHtml(d.purpose)}</p>
<h2>3. Consent &amp; Withdrawal</h2>
<p>Where processing relies on consent, you may withdraw your consent at any time by emailing <a href="mailto:${escHtml(d.email)}">${escHtml(d.email)}</a> or using our Data Request Form.</p>
<h2>4. Third-Party Processors</h2>
<p>We may share limited data with trusted service providers strictly to operate our service: ${escHtml(d.processors)}.</p>
<h2>5. Retention &amp; Safeguards</h2>
<p>Retention window: <strong>${escHtml(d.retention)}</strong>. We apply reasonable safeguards (HTTPS, access controls, backups) to protect personal data.</p>
<h2>6. Your Rights as a Data Principal</h2>
<ul>
<li>Request access to a summary of personal data held about you.</li>
<li>Request correction or updating of inaccurate data.</li>
<li>Request erasure of personal data no longer required for the stated purpose.</li>
<li>Raise a grievance with our contact below.</li>
</ul>
<h2>7. Grievance &amp; Contact</h2>
<p>Email: <a href="mailto:${escHtml(d.email)}">${escHtml(d.email)}</a><br/>Address: ${escHtml(d.address)}</p>
<p><em>Note: Technical starter template — review with a qualified legal advisor for statutory legal compliance.</em></p>
</body>
</html>`
}

export function buildDsrHtmlFile(input: {
  brand: string
  mode: DsrMode
  target: string
  sla: string
}): string {
  const brand = input.brand.trim() || 'Our Business'
  const target = input.target.trim() || (input.mode === 'whatsapp' ? '919999999999' : 'privacy@example.in')
  const cleanNum = target.replace(/[^0-9]/g, '') || '919999999999'
  const cleanEmail = target.replace(/[\r\n<>"'&]/g, '')
  const webhookTarget = safePolicyHref(target)

  const submitLogic =
    input.mode === 'mailto'
      ? `const subject = encodeURIComponent("DPDP Request: " + reqType + " (" + name + ")");
      const body = encodeURIComponent("Request Type: " + reqType + "\\nName: " + name + "\\nEmail/Phone: " + contact + "\\nDetails: " + details + "\\nSubmitted: " + new Date().toISOString());
      window.location.href = "mailto:" + ${safeScriptJson(cleanEmail)} + "?subject=" + subject + "&body=" + body;
      status.textContent = "Opening your email app with the pre-filled request...";`
      : input.mode === 'whatsapp'
      ? `const msg = encodeURIComponent("DPDP Data Request - " + ${safeScriptJson(brand)} + "\\nType: " + reqType + "\\nName: " + name + "\\nContact: " + contact + "\\nDetails: " + details);
      window.open("https://wa.me/${cleanNum}?text=" + msg, "_blank");
      status.textContent = "Opening WhatsApp with your request...";`
      : `fetch(${safeScriptJson(webhookTarget)}, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ business: ${safeScriptJson(brand)}, requestType: reqType, name, contact, details, submittedAt: new Date().toISOString() })
      }).then(r => {
        status.textContent = r.ok ? "Request submitted successfully. Save your timestamp for reference." : "Could not submit. Please try again.";
      }).catch(() => { status.textContent = "Network error while sending request."; });`

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Data Privacy Request — ${escHtml(brand)}</title>
<style>
  body{font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:24px}
  .wrap{max-width:560px;margin:24px auto;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:26px;box-shadow:0 8px 24px rgba(15,23,42,.06)}
  h1{margin:0 0 6px;font-size:1.35rem}
  p{color:#475569;font-size:.92rem;line-height:1.5}
  label{display:block;font-weight:600;font-size:.85rem;margin-top:14px;margin-bottom:5px}
  input,select,textarea{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:8px;padding:10px;font-size:.92rem;font-family:inherit}
  button{margin-top:18px;width:100%;background:#4f46e5;color:#fff;border:none;border-radius:9px;padding:12px;font-weight:700;font-size:.95rem;cursor:pointer}
  #status{margin-top:12px;font-size:.88rem;color:#4f46e5;font-weight:600}
</style>
</head>
<body>
<div class="wrap">
  <h1>Data Privacy Request — ${escHtml(brand)}</h1>
  <p>Submit a request to access, correct, delete your personal data, withdraw consent, or raise a grievance. ${escHtml(input.sla)}</p>
  <form id="dsr-form">
    <label for="reqType">Request Type</label>
    <select id="reqType" required>
      <option value="Access my data">Access a summary of my data</option>
      <option value="Correct my data">Correct or update my data</option>
      <option value="Delete / erase my data">Delete / erase my data</option>
      <option value="Withdraw consent">Withdraw marketing / tracking consent</option>
      <option value="Raise a grievance">Raise a privacy grievance</option>
    </select>
    <label for="name">Full Name</label>
    <input id="name" type="text" required placeholder="Your full name" />
    <label for="contact">Email or Phone Used With Us</label>
    <input id="contact" type="text" required placeholder="name@example.com or +91..." />
    <label for="details">Request Details</label>
    <textarea id="details" rows="3" placeholder="Briefly describe what you need updated, shared, or deleted."></textarea>
    <button type="submit">Submit Request</button>
    <div id="status" role="status"></div>
  </form>
</div>
<script>
  document.getElementById("dsr-form").addEventListener("submit", function(e){
    e.preventDefault();
    const reqType = document.getElementById("reqType").value;
    const name = document.getElementById("name").value.trim();
    const contact = document.getElementById("contact").value.trim();
    const details = document.getElementById("details").value.trim();
    const status = document.getElementById("status");
    ${submitLogic}
  });
</script>
</body>
</html>`
}
