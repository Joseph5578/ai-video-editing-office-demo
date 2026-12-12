# Roblox AI Game Studio Office

ออฟฟิศ 3D สำหรับส่งงานพัฒนาเกม Roblox ให้ Codex CLI บนเครื่อง Windows และนำข้อเสนอ Script/Parts เข้า Roblox Studio ผ่านปลั๊กอินของโปรแกรมนี้

## เปิดแอปบน Windows 11

1. ติดตั้ง Node.js LTS จากแหล่งทางการ หากยังไม่มี
2. แตก ZIP ไว้ในโฟลเดอร์ที่คุณอนุญาต แล้วเปิด `start.bat`
3. เปิดหน้า `http://127.0.0.1:4173`
4. เลือกโฟลเดอร์โปรเจกต์ที่ AI อ่านได้ โดยใช้ปุ่ม **เลือกโฟลเดอร์โปรเจกต์**
5. เลือก Roblox Studio Place ใหม่หรือโปรเจกต์ที่เปิดอยู่ แล้วเลือก Team, Manual หรือ Sequential

แอปตรวจหา Codex CLI ใน PATH และเรียกด้วย `codex exec --ephemeral --json --sandbox read-only` เท่านั้น Codex อ่านไฟล์ในโฟลเดอร์ที่คุณเลือกได้ แต่เขียนไฟล์ในโฟลเดอร์นั้นไม่ได้

## ติดตั้ง Roblox Studio Plugin

1. เปิด Roblox Studio และวาง Script ใหม่ไว้ใน ServerStorage ชั่วคราว
2. เปิด `roblox-studio-plugin.lua` จากชุดโปรแกรม แล้วคัดลอกเนื้อหาทั้งหมดใส่ Script นั้น
3. เลือก Script แล้วใช้เมนู Plugins ของ Studio เพื่อ **Save as Local Plugin**
4. เปิดปุ่ม **Game Studio Office** บนแถบ Plugins
5. ในหน้าต่าง Plugin ใส่รหัสชั่วคราวที่แสดงในแอป แล้วกด Connect
6. หาก Studio ขออนุญาตให้ Plugin สื่อสารกับ `127.0.0.1:4173` ให้ตรวจปลายทางก่อนอนุญาต

การเชื่อมต่อใช้ localhost และรหัสชั่วคราวในแต่ละครั้งที่เปิดแอป ไม่ใช้ API Key หรือรหัสบัญชี Roblox

## ส่งงานและนำไปใช้

- **Team**: CEO วางแผน; งานที่แยกกันทำได้เริ่มพร้อมกันเป็นกลุ่มไม่เกิน 3 งาน ส่วนงานที่มี dependency จะรอผลก่อน
- **Manual**: เลือก Agent ที่ต้องการและส่งงานตรง
- **Sequential**: ทำงานตามลำดับที่ CEO วาง
- ตรวจแผนก่อนเริ่ม Agent; ดู Script/Parts ที่ได้ในรายการข้อเสนอ
- Export ข้อเสนอได้เป็น JSON โดยไม่แก้ Studio
- ปุ่มอนุมัติทั้งชุดส่งข้อเสนอไป Plugin ซึ่งสร้าง Script/ModuleScript/LocalScript หรือ Parts ที่ระบุใน Place ปัจจุบัน
- Plugin ตรวจชื่อซ้ำและตำแหน่งที่อนุญาตก่อนแก้ ถ้ามีข้อผิดพลาดระหว่าง batch จะลบวัตถุที่สร้างใน batch นั้น
- Plugin ไม่บันทึก Place, ไม่กด Play และไม่ Publish เกมให้เอง ตรวจใน Studio แล้วจึงบันทึกหรือทดสอบด้วยตนเอง

## การปกป้องโปรเจกต์

แอปรับคำสั่งเฉพาะจาก localhost, จำกัด Codex ให้อ่านในโฟลเดอร์ที่เลือก, ไม่อ่าน credential, ใช้ Codex read-only sandbox, ตั้ง timeout 120 วินาที และปุ่ม Stop ยุติ CLI ปัจจุบัน Codex CLI ใช้บัญชีที่ลงชื่อเข้าใช้ของคุณ และอาจส่งโจทย์/บริบทไฟล์ที่อ่านได้ไปยังบริการ Codex; แอปไม่เรียก API แบบมีค่าใช้จ่ายเพิ่มหรือขอ API Key หากเชื่อมปลั๊กอินกับ Studio แอปจะส่งชื่อ ตำแหน่ง และ Source ของ Script สูงสุด 100 รายการ (รวมไม่เกิน 600 KB) ที่อยู่ใน ServerScriptService, ReplicatedStorage, StarterGui และ StarterPlayerScripts มายังแอปในเครื่องเพื่อใช้เป็นบริบทของงาน และอาจถูกรวมในคำสั่งที่ส่งผ่าน Codex

รายการอนุมัติทั้งหมดจะถูกตรวจชื่อและชนิดวัตถุทางฝั่งแอปอีกครั้งก่อนเข้า Plugin Parent ที่อนุญาตคือ ServerScriptService, ReplicatedStorage, StarterGui, StarterPlayerScripts และ Workspace

## ข้อจำกัดรุ่นนี้

- ใช้ Codex CLI ที่ตรวจพบก่อน; หากหาไม่พบจะแสดง Needs Setup และไม่ปลอมผลสำเร็จ
- งานของ Game Designer, Animator, VFX, QA และ Analyst จะสร้างโค้ด/Parts หรือตอบเป็นคำแนะนำตามความเหมาะสม งานบางประเภทไม่กลายเป็น Animation asset หรือการทดสอบ Play อัตโนมัติ
- โมเดลเริ่มจาก Roblox Parts; การนำเข้าโมเดล Blender แยกยังไม่รวม
- Plugin และ HTTP permission ยังต้องลองกับ Studio ที่ติดตั้งจริงของผู้ใช้ในขั้นตอนติดตั้ง เพราะการอนุญาต Plugin ต้องเกิดใน Studio
- เว็บสาธารณะเป็นเดโมเท่านั้น เชื่อม Codex CLI หรือ Roblox Studio ในเครื่องไม่ได้
- ออฟฟิศ 3D โหลด Three.js จาก CDN จึงต้องมีอินเทอร์เน็ตและ WebGL

## Source files

- `index.html`, `app.js`, `styles.css`, `office-3d.css`, `office3d.js`: แอปและฉาก 3D
- `server.mjs`: local API, Codex CLI, project scope และ Roblox plugin bridge
- `roblox-studio-plugin.lua`: ปลั๊กอินเชื่อมต่อ Studio
- `start.bat`: เปิดเซิร์ฟเวอร์และหน้าเว็บ
- `public-site/`: public demo ไม่มีการเชื่อมต่อ AI หรือ Roblox Studio

