/* support: the https link of the donation page; while it is empty the Support page shows no button.
   Registration server (Supabase). The key is the public "publishable" one, safe to ship in the app.
   Registration runs in the Android app (file: pages) the iPhone app (dentpass: pages) and the web version (DENT_WEB). The claude.ai web preview cannot reach other servers, so it stays off there. */
window.DENT_CONFIG = { url: 'https://bgsmvocacqyzdvluxsjj.supabase.co', key: 'sb_publishable_7FUo4JyIe-LtsfkmzwXniQ_Z1TbgYzj', support: 'https://ko-fi.com/dentpassge', on: ['file:', 'dentpass:'].includes(location.protocol) || !!window.DENT_WEB };
