/*******************************************************
 * 00_Config.gs : ค่าคงที่ / โครงสร้างตาราง / สถานะ
 *******************************************************/
const CONFIG = {
  APP_NAME  : 'ระบบสารบรรณรับ-ส่งหนังสือ',
  ORG_NAME  : 'สำนักงานคณะกรรมการการเลือกตั้งประจำจังหวัดกำแพงเพชร',
  SHORT_ORG : 'สนง.กกต.กำแพงเพชร',
  DOC_PREFIX: 'ที่ ลต (กพ) ',        // บังคับขึ้นต้นเลขที่หนังสือ
  TZ        : 'Asia/Bangkok',
  SESSION_HOURS : 8,                 // อายุ session
  MAX_FILE_MB   : 10,                // ปรับได้จากหน้า Settings
  ALLOWED_EXT   : ['pdf','doc','docx','xls','xlsx','jpg','jpeg','png'],
  ROOT_FOLDER   : 'E-SARABAN-KPP',   // โฟลเดอร์หลักใน Drive
  HASH_ROUNDS   : 1200
};

/* ชื่อชีต */
const T = {
  USERS:'Users', GROUPS:'Groups', DOCS:'Documents', RECIP:'DocRecipients',
  REPLIES:'Replies', TIMELINE:'Timeline', FILES:'Files',
  NOTI:'Notifications', AUDIT:'AuditLog', SESSION:'Sessions', SETTINGS:'Settings'
};

/* โครงสร้างคอลัมน์ (header row) */
const SCHEMA = {
  Users        : ['id','code','fullname','position','affiliation','agency','phone',
                  'username','password','salt','role','group_id','status','created_at','last_login'],
  Groups       : ['id','name','type','description','created_at'],
  Documents    : ['id','reg_no','doc_no','doc_date','subject','doc_type','speed','secret',
                  'detail','sender_id','sender_name','group_ids','status','created_at'],
  DocRecipients: ['id','doc_id','user_id','status','received_at','read_at','ack_at','replied_at'],
  Replies      : ['id','doc_id','recip_id','user_id','user_name','group_id','doc_no','doc_date',
                  'subject','speed','note','status','created_at','admin_read_at','admin_note'],
  Timeline     : ['id','doc_id','ref_type','actor_id','actor_name','action','detail','created_at'],
  Files        : ['id','drive_id','name','orig_name','mime','size','folder',
                  'owner_type','owner_id','uploaded_by','created_at'],
  Notifications: ['id','user_id','title','message','type','link','is_read','created_at'],
  AuditLog     : ['id','user_id','username','action','detail','agent','created_at'],
  Sessions     : ['token','user_id','csrf','created_at','expires_at'],
  Settings     : ['key','value']
};

/* สถานะหนังสือของผู้รับ */
const RSTATUS = {
  NEW:'NEW', READ:'READ', PENDING:'PENDING', REPLIED:'REPLIED', CANCELLED:'CANCELLED'
};
/* สถานะหนังสือ (ภาพรวม) */
const DSTATUS = { SENT:'SENT', PROGRESS:'PROGRESS', DONE:'DONE', CANCELLED:'CANCELLED' };
/* สถานะหนังสือที่ส่งกลับ */
const RPSTATUS = { NEW:'NEW', CHECKING:'CHECKING', FORWARDED:'FORWARDED', DONE:'DONE' };

const ROLES = { SUPER:'SUPER_ADMIN', ADMIN:'ADMIN', MEMBER:'MEMBER' };

/* สิทธิ์ที่แต่ละ action ต้องการ — ใช้โดย Router (RBAC) */
const ACL = {
  'auth.login'        : '*',      'auth.logout'       : 'any',
  'auth.me'           : 'any',    'auth.changePassword':'any',
  'auth.updateProfile': 'any',
  'user.list':'ADMIN','user.create':'ADMIN','user.update':'ADMIN','user.delete':'SUPER_ADMIN',
  'user.setStatus':'ADMIN','user.resetPassword':'ADMIN','user.history':'ADMIN',
  'group.list':'any','group.save':'ADMIN','group.delete':'ADMIN',
  'doc.send':'ADMIN','doc.list':'ADMIN','doc.registry':'ADMIN','doc.updateStatus':'ADMIN',
  'doc.forward':'ADMIN','doc.inbox':'any','doc.detail':'any','doc.markRead':'any','doc.ack':'any',
  'reply.create':'any','reply.listMine':'any','reply.listAdmin':'ADMIN',
  'reply.updateStatus':'ADMIN','reply.respond':'ADMIN',
  'file.get':'any',
  'noti.list':'any','noti.read':'any','noti.readAll':'any','noti.count':'any',
  'dash.admin':'ADMIN','dash.member':'any',
  'report.get':'ADMIN','audit.list':'ADMIN',
  'settings.get':'any','settings.save':'ADMIN'
};