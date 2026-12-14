// วาง URL ของ Web App (ลงท้าย /exec) ห้ามใส่รหัสผ่านหรือ Token ใดๆ ในไฟล์นี้
const API_URL = 'https://script.google.com/macros/s/AKfycbzblpfvcazYzLi_voMa7JjkiwJmrr_-PFALbb_c8a04UAy08m7BZ-QFumWcqg8pkEB-/exec';
const IDLE_MINUTES = 60;   // ไม่ใช้งานเกินนี้ ออกจากระบบอัตโนมัติ
var CFG = {
  appName: 'ระบบสารบรรณรับ-ส่งหนังสือ',
  orgName: 'สำนักงานคณะกรรมการการเลือกตั้งประจำจังหวัดกำแพงเพชร',
  prefix: 'ที่ ลต (กพ) ',
  color: '#17458f',
  maxMB: 10
};
 
