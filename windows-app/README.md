# AI Video Editing Office

เว็บแอปทำงานในเครื่อง สำหรับจัดคลิปวิดีโอและส่งโจทย์ข้อความให้ Codex CLI ที่ติดตั้งไว้

## เปิดใช้งานบน Windows

1. ติดตั้ง Node.js รุ่น LTS หากเครื่องยังไม่มี
2. ดับเบิลคลิก `start.bat`
3. เปิดเว็บที่ `http://127.0.0.1:4173` หากไม่เปิดให้อัตโนมัติ
4. ปิดหน้าต่างโปรแกรมเมื่อเลิกใช้งาน

แอปใช้เฉพาะ localhost ไม่ต้องสมัครบริการใหม่หรือกรอก API Key

## สิ่งที่ทำงานในรุ่นนี้

- นำเข้าวิดีโอหลายไฟล์ ดูตัวอย่าง และจัดเก็บไฟล์ใน IndexedDB ของเบราว์เซอร์บนเครื่องนี้
- Timeline รองรับ trim, split, delete และลากเพื่อเรียงคลิป
- เลือกกรอบ 9:16, 16:9 หรือ 1:1 และบันทึกวิดีโอที่เรนเดอร์ในเบราว์เซอร์
- บันทึกโปรเจกต์ปัจจุบันและประวัติโจทย์ไว้ในเบราว์เซอร์
- ออฟฟิศ 3D มุมไอโซเมตริก มีโต๊ะ ห้องประชุม โซฟา ต้นไม้ และน้องหมาทรงกลมที่ลากด้วยเมาส์ได้
- ส่งโจทย์ให้ Director ทำแผนก่อน ผู้ใช้ตรวจและอนุมัติ แล้วเอเจนต์ที่เลือกทำงานผ่าน Codex CLI ทีละคนตามลำดับ
- ปุ่ม Stop ยุติกระบวนการ Codex CLI ปัจจุบันและหยุดลำดับงานถัดไป

## ข้อจำกัดที่ต้องทราบ

- ต้องต่ออินเทอร์เน็ตเพื่อโหลดไลบรารี Three.js จาก CDN และต้องใช้เบราว์เซอร์ที่รองรับ WebGL
- Codex CLI ใช้ได้เมื่อมีการติดตั้งและลงชื่อเข้าใช้แล้ว การส่งงานครั้งแรกจะแสดงผลจริงหรือข้อผิดพลาด
- งาน AI ได้รับเฉพาะข้อความโจทย์ ไม่ได้รับไฟล์วิดีโอ จึงวิเคราะห์ภาพ/เสียง หาไฮไลต์จริง หรือถอดเสียงไม่ได้
- การเลือก Subtitle Dog, Sound Designer หรือ Colorist ส่งคำขอเพื่อขอคำแนะนำตามบทบาทเท่านั้น แอปยังไม่สร้างซับ เพลง กราฟิก หรือปรับสีให้อัตโนมัติ
- การตัดต่อปรับสัดส่วนภาพและเรียงคลิปได้ แต่ยังไม่มีการใส่ข้อความ/ซับบนภาพหรือปรับระดับเสียงแยกคลิป
- ระบบจะใช้ MP4 หากเบราว์เซอร์มีตัวบันทึก MP4 ที่รองรับ ถ้าไม่รองรับจะส่งออกเป็น WebM และแจ้งชนิดไฟล์ตามจริง FFmpeg ไม่พบในเครื่อง ณ วันที่สร้างแอป
- เบราว์เซอร์บันทึกข้อมูลโปรเจกต์ในเครื่องนี้ โปรดอย่าล้างข้อมูลเว็บไซต์ หากต้องการเก็บคลิปและประวัติงาน

การประชุมและการเดินในรุ่น Windows ประกอบกับสถานะจากคำขอ Codex ที่กำลังทำงานจริง งาน AI รับเฉพาะข้อความ ไม่ได้เข้าถึงไฟล์วิดีโอ

## Office and character art

The office is rendered as a real-time WebGL 3D scene with an orthographic isometric camera. Rooms, dividers, furniture, plants, monitors, and ten rounded dog models are 3D meshes. Dogs can be picked up and moved with the mouse. A local Codex task starts with a Director plan, waits for user approval, then routes selected agents sequentially; other teammates wait at the meeting table. The public edition clearly stays in manual handoff mode. Three.js is loaded from its pinned jsDelivr module URL, so internet access is needed for the 3D renderer.

