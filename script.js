/* ==========================================================================
   Lê Gia Thư Quán — Logic ứng dụng bán sách (JavaScript thuần)
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "le_gia_thu_quan_cart_v1";
  const FREE_SHIPPING_THRESHOLD = 300000;
  const STANDARD_SHIPPING_FEE = 30000;

  const CATEGORY_META = {
    "all": { label: "Tất cả đầu sách", chip: "Tất cả" },
    "dac-ban": { label: "Ấn phẩm Đặc Bản", chip: "Đặc Bản" },
    "van-hoc": { label: "Sách Văn học", chip: "Văn học" },
    "cong-nghe": { label: "Sách Công nghệ", chip: "Công nghệ" },
    "vien-tuong": { label: "Sách Viễn tưởng", chip: "Viễn tưởng" },
    "hien-sinh": { label: "Triết học Hiện sinh", chip: "Hiện sinh" }
  };

  const PROMO_CODES = {
    LEGIA10: {
      code: "LEGIA10",
      description: "Giảm 10% cho lần mua đầu tiên",
      calcDiscount: (subtotal) => Math.round(subtotal * 0.1)
    },
    SACH20: {
      code: "SACH20",
      description: "Giảm 20.000 ₫ cho đơn từ 150.000 ₫",
      calcDiscount: (subtotal) => (subtotal >= 150000 ? 20000 : 0)
    }
  };

  /**
   * Kho dữ liệu 44 đầu sách chọn lọc:
   * 12 cuốn Đặc Bản + 32 cuốn thuộc 4 thể loại (Văn học, Công nghệ, Viễn tưởng, Hiện sinh)
   */
  const BOOKS = [
    // --- VĂN HỌC ---
    {
      id: "vh-01",
      title: "Số Đỏ",
      author: "Vũ Trọng Phụng",
      category: "van-hoc",
      price: 98000,
      pages: 260,
      year: 2023,
      publisher: "NXB Văn Học",
      featuredOrder: 1,
      cover: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Sodobanindau.jpg/250px-Sodobanindau.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780472068043-L.jpg",
      description: "Kiệt tác trào phúng xuất sắc của văn học Việt Nam hiện đại, khắc họa sắc nét xã hội thành thị đầu thế kỷ XX qua nhân vật Xuân Tóc Đỏ."
    },
    {
      id: "vh-02",
      title: "Trăm Năm Cô Đơn",
      author: "Gabriel García Márquez",
      category: "van-hoc",
      price: 185000,
      pages: 512,
      year: 2024,
      publisher: "NXB Văn Học",
      featuredOrder: 2,
      cover: "https://covers.openlibrary.org/b/isbn/9780061120091-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/006112009X-L.jpg",
      description: "Bản trường ca hiện thực huyền ảo về bảy thế hệ dòng họ Buendía tại ngôi làng Macondo huyền thoại."
    },
    {
      id: "vh-03",
      title: "Rừng Na Uy",
      author: "Haruki Murakami",
      category: "van-hoc",
      price: 155000,
      pages: 488,
      year: 2023,
      publisher: "NXB Hội Nhà Văn",
      featuredOrder: 7,
      cover: "https://covers.openlibrary.org/b/isbn/9780375704024-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780099448822-L.jpg",
      description: "Câu chuyện đầy hoài niệm về tuổi trẻ, mất mát và tình yêu tại Tokyo cuối thập niên 1960."
    },
    {
      id: "vh-04",
      title: "Cánh Đồng Bất Tận",
      author: "Nguyễn Ngọc Tư",
      category: "van-hoc",
      price: 89000,
      pages: 216,
      year: 2022,
      publisher: "NXB Trẻ",
      featuredOrder: 12,
      cover: "https://www.nxbtre.com.vn/Images/Book/nxbtre_full_30122019_111202.jpg",
      fallbackCover: "https://www.nxbtre.com.vn/Images/Book/nxbtre_full_22592021_045917.jpg",
      description: "Tập truyện ngắn đậm chất sông nước Nam Bộ với giọng văn mộc mạc, day dứt về thân phận con người."
    },

    // --- CÔNG NGHỆ ---
    {
      id: "cn-01",
      title: "Clean Code — Mã Sạch",
      author: "Robert C. Martin",
      category: "cong-nghe",
      price: 295000,
      pages: 464,
      year: 2024,
      publisher: "NXB Thông Tin & Truyền Thông",
      featuredOrder: 3,
      cover: "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/0132350882-L.jpg",
      description: "Cẩm nang kinh điển giúp lập trình viên rèn luyện tư duy viết mã nguồn dễ đọc, dễ bảo trì và chuẩn mực kỹ thuật phần mềm."
    },
    {
      id: "cn-02",
      title: "Lập Trình Viên Thực Dụng",
      author: "Andrew Hunt & David Thomas",
      category: "cong-nghe",
      price: 265000,
      pages: 380,
      year: 2023,
      publisher: "NXB Khoa Học & Kỹ Thuật",
      featuredOrder: 8,
      cover: "https://covers.openlibrary.org/b/isbn/9780201616224-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/020161622X-L.jpg",
      description: "Những nguyên lý vượt thời gian về nghề phát triển phần mềm: từ kiến trúc hệ thống đến thói quen làm việc hiệu quả."
    },
    {
      id: "cn-03",
      title: "Thiết Kế Hệ Thống Dữ Liệu Lớn",
      author: "Martin Kleppmann",
      category: "cong-nghe",
      price: 340000,
      pages: 610,
      year: 2024,
      publisher: "NXB Bách Khoa",
      featuredOrder: 5,
      cover: "https://covers.openlibrary.org/b/isbn/9781449373320-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/1449373321-L.jpg",
      description: "Phân tích chuyên sâu kiến trúc lưu trữ, xử lý phân tán, tính nhất quán và khả năng mở rộng của các hệ thống hiện đại."
    },
    {
      id: "cn-04",
      title: "Tư Duy Thuật Toán Hiện Đại",
      author: "Aditya Bhargava",
      category: "cong-nghe",
      price: 195000,
      pages: 288,
      year: 2023,
      publisher: "NXB Dân Trí",
      featuredOrder: 14,
      cover: "https://covers.openlibrary.org/b/isbn/9781617292231-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/1617292230-L.jpg",
      description: "Trình bày trực quan các thuật toán tìm kiếm, sắp xếp, đồ thị và quy hoạch động bằng hình minh họa dễ hiểu."
    },

    // --- VIỄN TƯỞNG ---
    {
      id: "vt-01",
      title: "Xứ Cát (Dune)",
      author: "Frank Herbert",
      category: "vien-tuong",
      price: 245000,
      pages: 680,
      year: 2024,
      publisher: "NXB Hội Nhà Văn",
      featuredOrder: 4,
      cover: "https://covers.openlibrary.org/b/isbn/0441172717-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780340765906-L.jpg",
      description: "Sử thi khoa học viễn tưởng vĩ đại về hành tinh sa mạc Arrakis, cuộc chiến sinh tồn, sinh thái học và quyền lực đế chế."
    },
    {
      id: "vt-02",
      title: "Tam Thể",
      author: "Lưu Từ Hân",
      category: "vien-tuong",
      price: 215000,
      pages: 472,
      year: 2023,
      publisher: "NXB Hà Nội",
      featuredOrder: 6,
      cover: "https://covers.openlibrary.org/b/isbn/9780765382030-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780765377067-L.jpg",
      description: "Tác phẩm đoạt giải Hugo kể về cuộc tiếp xúc đầu tiên giữa nhân loại và nền văn minh ngoài Trái Đất đầy kịch tính."
    },
    {
      id: "vt-03",
      title: "1984",
      author: "George Orwell",
      category: "vien-tuong",
      price: 132000,
      pages: 344,
      year: 2023,
      publisher: "NXB Văn Học",
      featuredOrder: 10,
      cover: "https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780452262935-L.jpg",
      description: "Tiểu thuyết phản địa đàng kinh điển cảnh báo về sự kiểm soát thông tin, ngôn ngữ và quyền tự do tư tưởng."
    },
    {
      id: "vt-04",
      title: "Thế Giới Mới Tươi Đẹp",
      author: "Aldous Huxley",
      category: "vien-tuong",
      price: 142000,
      pages: 310,
      year: 2022,
      publisher: "NXB Thế Giới",
      featuredOrder: 15,
      cover: "https://covers.openlibrary.org/b/isbn/9780060850524-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9783596508020-L.jpg",
      description: "Viễn cảnh xã hội tương lai nơi con người được lập trình bằng công nghệ sinh học và giải trí để triệt tiêu khát vọng cá nhân."
    },

    // --- HIỆN SINH ---
    {
      id: "hs-01",
      title: "Người Dưng",
      author: "Albert Camus",
      category: "hien-sinh",
      price: 95000,
      pages: 176,
      year: 2024,
      publisher: "NXB Văn Học",
      featuredOrder: 9,
      cover: "https://covers.openlibrary.org/b/isbn/9780679720201-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/0679720200-L.jpg",
      description: "Tác phẩm biểu tượng của triết học phi lý, theo chân Meursault đối diện sự thờ ơ của thế giới và bản án của xã hội."
    },
    {
      id: "hs-02",
      title: "Buồn Nôn",
      author: "Jean-Paul Sartre",
      category: "hien-sinh",
      price: 148000,
      pages: 312,
      year: 2023,
      publisher: "NXB Tri Thức",
      featuredOrder: 11,
      cover: "https://covers.openlibrary.org/b/isbn/0811220303-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/0811201880-L.jpg",
      description: "Nhật ký triết học của Antoine Roquentin khi nhận ra sự tồn tại trần trụi và tự do tuyệt đối của con người."
    },
    {
      id: "hs-03",
      title: "Đi Tìm Lẽ Sống",
      author: "Viktor E. Frankl",
      category: "hien-sinh",
      price: 118000,
      pages: 224,
      year: 2024,
      publisher: "NXB Tổng Hợp",
      featuredOrder: 13,
      cover: "https://covers.openlibrary.org/b/id/8513036-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780807014271-L.jpg",
      description: "Hồi ký và liệu pháp ý nghĩa (Logotherapy) giúp con người tìm thấy mục đích sống ngay trong nghịch cảnh khắc nghiệt nhất."
    },
    {
      id: "hs-04",
      title: "Huyền Thoại Sisyphus",
      author: "Albert Camus",
      category: "hien-sinh",
      price: 112000,
      pages: 208,
      year: 2023,
      publisher: "NXB Thế Giới",
      featuredOrder: 16,
      cover: "https://covers.openlibrary.org/b/isbn/9780679733737-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/0679733736-L.jpg",
      description: "Tiểu luận triết học sâu sắc đặt câu hỏi về ý nghĩa cuộc sống và tinh thần phản kháng trước sự phi lý."
    },

    // --- ĐẶC BẢN (12 CUỐN ẤN BẢN ĐẶC BIỆT / SƯU TẦM) ---
    {
      id: "db-01",
      title: "Hoàng Tử Bé (Đặc Bản Bìa Cứng)",
      author: "Antoine de Saint-Exupéry",
      category: "dac-ban",
      price: 220000,
      pages: 136,
      year: 2025,
      publisher: "NXB Hội Nhà Văn",
      featuredOrder: 17,
      cover: "https://covers.openlibrary.org/b/isbn/9782070116270-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/2070116271-L.jpg",
      description: "Ấn bản bìa cứng gáy vải in màu toàn bộ tranh thủy mặc nguyên tác của Saint-Exupéry, kèm hộp đựng sưu tầm."
    },
    {
      id: "db-02",
      title: "Nhà Giả Kim (Ấn Bản Kỷ Niệm)",
      author: "Paulo Coelho",
      category: "dac-ban",
      price: 249000,
      pages: 240,
      year: 2024,
      publisher: "NXB Văn Học",
      featuredOrder: 18,
      cover: "https://covers.openlibrary.org/b/isbn/9780062390622-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg",
      description: "Phiên bản kỷ niệm bìa cứng ép nhũ vàng sang trọng kể về hành trình theo đuổi vận mệnh của chàng chăn cừu Santiago."
    },
    {
      id: "db-03",
      title: "Chúa Tể Những Chiếc Nhẫn (Tuyển Tập)",
      author: "J.R.R. Tolkien",
      category: "dac-ban",
      price: 680000,
      pages: 1216,
      year: 2024,
      publisher: "NXB Văn Học",
      featuredOrder: 19,
      cover: "https://covers.openlibrary.org/b/isbn/9780395974681-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780061917806-L.jpg",
      description: "Bộ đại sử thi Trung Địa gộp trọn 3 phần trong ấn bản đặc biệt kèm bản đồ gấp khổ lớn và minh họa cổ điển."
    },
    {
      id: "db-04",
      title: "Bắt Trẻ Đồng Xanh (Ấn Bản Sưu Tầm)",
      author: "J.D. Salinger",
      category: "dac-ban",
      price: 195000,
      pages: 278,
      year: 2024,
      publisher: "NXB Hội Nhà Văn",
      featuredOrder: 20,
      cover: "https://covers.openlibrary.org/b/isbn/9780316769174-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/0316769177-L.jpg",
      description: "Ấn bản giới hạn giấy kem Nhật Bản về ba ngày lang thang đầy trăn trở của Holden Caulfield tại New York."
    },
    {
      id: "db-05",
      title: "Sapiens — Lược Sử Loài Người (Minh Họa)",
      author: "Yuval Noah Harari",
      category: "dac-ban",
      price: 385000,
      pages: 560,
      year: 2024,
      publisher: "NXB Thế Giới",
      featuredOrder: 21,
      cover: "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780099590088-L.jpg",
      description: "Ấn bản bìa cứng khổ lớn tổng hợp lịch sử tiến hóa, nông nghiệp và khoa học của nhân loại qua 70.000 năm."
    },
    {
      id: "db-06",
      title: "Dế Mèn Phiêu Lưu Ký (Đặc Bản Tranh Màu)",
      author: "Tô Hoài",
      category: "dac-ban",
      price: 260000,
      pages: 192,
      year: 2024,
      publisher: "NXB Kim Đồng",
      featuredOrder: 22,
      cover: "https://commons.wikimedia.org/wiki/Special:FilePath/B%C3%ACa_D%E1%BA%BF_M%C3%A8n_Phi%C3%AAu_L%C6%B0u_K%C3%BD_c%E1%BB%A7a_NXB_T%C3%A2n_D%C3%A2n.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780472068043-L.jpg",
      description: "Phiên bản đặc biệt tôn vinh kiệt tác văn học thiếu nhi Việt Nam, tái hiện trọn vẹn hành trình trưởng thành của Dế Mèn."
    },
    {
      id: "db-07",
      title: "Truyện Kiều (Ấn Bản Song Ngữ Bìa Cứng)",
      author: "Nguyễn Du",
      category: "dac-ban",
      price: 320000,
      pages: 368,
      year: 2023,
      publisher: "NXB Văn Học",
      featuredOrder: 23,
      cover: "https://covers.openlibrary.org/b/isbn/9780300040517-L.jpg",
      fallbackCover: "https://commons.wikimedia.org/wiki/Special:FilePath/ThuykieuTruyen.jpg",
      description: "Ấn bản kỷ niệm Đoạn Trường Tân Thanh với phần chú giải điển tích, minh họa cổ phong và phụ lục văn bản quý."
    },
    {
      id: "db-08",
      title: "Sherlock Holmes Toàn Tập (Bìa Cứng)",
      author: "Arthur Conan Doyle",
      category: "dac-ban",
      price: 495000,
      pages: 1120,
      year: 2024,
      publisher: "NXB Văn Học",
      featuredOrder: 24,
      cover: "https://covers.openlibrary.org/b/isbn/9780140056945-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9781593082031-L.jpg",
      description: "Tuyển tập đầy đủ 4 tiểu thuyết và 56 truyện ngắn trinh thám kinh điển của thám tử lừng danh phố Baker."
    },
    {
      id: "db-09",
      title: "Những Người Khốn Khổ (Boxset Đặc Biệt)",
      author: "Victor Hugo",
      category: "dac-ban",
      price: 540000,
      pages: 1488,
      year: 2024,
      publisher: "NXB Văn Học",
      featuredOrder: 25,
      cover: "https://covers.openlibrary.org/b/isbn/9780451525260-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/0451525264-L.jpg",
      description: "Trọn bộ thiên sử thi nhân đạo về Jean Valjean và nước Pháp thế kỷ XIX trong ấn bản bìa cứng có hộp bảo vệ."
    },
    {
      id: "db-10",
      title: "Tội Ác Và Hình Phạt (Bìa Cứng Cổ Điển)",
      author: "Fyodor Dostoevsky",
      category: "dac-ban",
      price: 310000,
      pages: 720,
      year: 2024,
      publisher: "NXB Văn Học",
      featuredOrder: 26,
      cover: "https://covers.openlibrary.org/b/isbn/0679734503-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg",
      description: "Ấn bản sưu tầm mạ chữ nổi khắc họa giằng xé tâm lý tột cùng của Raskolnikov giữa lý trí và lương tri."
    },
    {
      id: "db-11",
      title: "Kiêu Hãnh Và Định Kiến (Hoa Văn Bìa Cứng)",
      author: "Jane Austen",
      category: "dac-ban",
      price: 255000,
      pages: 432,
      year: 2024,
      publisher: "NXB Văn Học",
      featuredOrder: 27,
      cover: "https://covers.openlibrary.org/b/isbn/9781593080204-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780553213102-L.jpg",
      description: "Phiên bản bìa cứng hoa văn cổ điển Anh quốc về mối tình sâu sắc và dí dỏm giữa Elizabeth Bennet và ngài Darcy."
    },
    {
      id: "db-12",
      title: "Đại Gia Gatsby (Ấn Bản Art Deco)",
      author: "F. Scott Fitzgerald",
      category: "dac-ban",
      price: 210000,
      pages: 224,
      year: 2024,
      publisher: "NXB Hội Nhà Văn",
      featuredOrder: 28,
      cover: "https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780020198819-L.jpg",
      description: "Ấn bản nghệ thuật phong cách thập niên 1920 tái hiện giấc mơ Mỹ hoa lệ và bi kịch tình yêu của Jay Gatsby."
    },

    // --- BỔ SUNG VĂN HỌC (+4 CUỐN) ---
    {
      id: "vh-05",
      title: "Giết Con Chim Nhại",
      author: "Harper Lee",
      category: "van-hoc",
      price: 145000,
      pages: 416,
      year: 2024,
      publisher: "NXB Văn Học",
      featuredOrder: 29,
      cover: "https://covers.openlibrary.org/b/isbn/0060935464-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780061980268-L.jpg",
      description: "Câu chuyện xúc động về lòng nhân ái, công lý và tuổi thơ qua ánh nhìn trong trẻo của cô bé Scout Finch."
    },
    {
      id: "vh-06",
      title: "Bố Già",
      author: "Mario Puzo",
      category: "van-hoc",
      price: 175000,
      pages: 576,
      year: 2023,
      publisher: "NXB Văn Học",
      featuredOrder: 30,
      cover: "https://covers.openlibrary.org/b/isbn/9780749324681-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/0749324686-L.jpg",
      description: "Tiểu thuyết kinh điển về gia tộc mafia Corleone, danh dự, gia đình và mặt tối quyền lực nước Mỹ."
    },
    {
      id: "vh-07",
      title: "Ông Già Và Biển Cả",
      author: "Ernest Hemingway",
      category: "van-hoc",
      price: 78000,
      pages: 144,
      year: 2024,
      publisher: "NXB Văn Học",
      featuredOrder: 31,
      cover: "https://covers.openlibrary.org/b/isbn/9780099908401-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780743237307-L.jpg",
      description: "Khúc tráng ca bất hủ về nghị lực phi thường của lão ngư Santiago giữa đại dương bao la."
    },
    {
      id: "vh-08",
      title: "Chiến Binh Cầu Vồng",
      author: "Andrea Hirata",
      category: "van-hoc",
      price: 129000,
      pages: 428,
      year: 2023,
      publisher: "NXB Hội Nhà Văn",
      featuredOrder: 32,
      cover: "https://covers.openlibrary.org/b/isbn/9781742758589-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9789791227841-L.jpg",
      description: "Hành trình vượt nghèo đầy cảm hứng của mười đứa trẻ tại ngôi trường làng Belitong dưới sự dìu dắt của cô giáo Mus."
    },

    // --- BỔ SUNG CÔNG NGHỆ (+4 CUỐN) ---
    {
      id: "cn-05",
      title: "Refactoring — Tái Cấu Trúc Mã Nguồn",
      author: "Martin Fowler",
      category: "cong-nghe",
      price: 365000,
      pages: 448,
      year: 2024,
      publisher: "NXB Khoa Học & Kỹ Thuật",
      featuredOrder: 33,
      cover: "https://covers.openlibrary.org/b/isbn/9780134757599-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780201485677-L.jpg",
      description: "Hướng dẫn chi tiết kỹ thuật cải thiện cấu trúc bên trong của phần mềm mà không làm thay đổi hành vi bên ngoài."
    },
    {
      id: "cn-06",
      title: "Code Complete — Nghệ Thuật Xây Dựng Phần Mềm",
      author: "Steve McConnell",
      category: "cong-nghe",
      price: 420000,
      pages: 960,
      year: 2024,
      publisher: "NXB Thông Tin & Truyền Thông",
      featuredOrder: 34,
      cover: "https://covers.openlibrary.org/b/isbn/9780735619678-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/0735619670-L.jpg",
      description: "Bộ bách khoa toàn thư thực hành về thiết kế, xây dựng, gỡ lỗi và tối ưu chất lượng mã nguồn."
    },
    {
      id: "cn-07",
      title: "Design Patterns — Các Mẫu Thiết Kế",
      author: "Erich Gamma & Gang of Four",
      category: "cong-nghe",
      price: 330000,
      pages: 416,
      year: 2023,
      publisher: "NXB Bách Khoa",
      featuredOrder: 35,
      cover: "https://covers.openlibrary.org/b/isbn/9780201633610-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/0201633612-L.jpg",
      description: "23 mẫu thiết kế hướng đối tượng kinh điển giúp giải quyết các bài toán kiến trúc phần mềm lặp lại."
    },
    {
      id: "cn-08",
      title: "Tháng-Người Huyền Thoại",
      author: "Frederick P. Brooks Jr.",
      category: "cong-nghe",
      price: 215000,
      pages: 336,
      year: 2023,
      publisher: "NXB Dân Trí",
      featuredOrder: 36,
      cover: "https://covers.openlibrary.org/b/isbn/9780201835953-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/0201006502-L.jpg",
      description: "Những bài tiểu luận sâu sắc về quản lý dự án phần mềm và lý do thêm người vào dự án trễ lại khiến nó trễ hơn."
    },

    // --- BỔ SUNG VIỄN TƯỞNG (+4 CUỐN) ---
    {
      id: "vt-05",
      title: "Foundation — Đế Chế Thiên Hà",
      author: "Isaac Asimov",
      category: "vien-tuong",
      price: 189000,
      pages: 320,
      year: 2024,
      publisher: "NXB Hội Nhà Văn",
      featuredOrder: 37,
      cover: "https://covers.openlibrary.org/b/isbn/9780345308993-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780553382570-L.jpg",
      description: "Nhà toán học Hari Seldon dùng Tâm sử học dự đoán sự sụp đổ của Đế chế Thiên Hà và lập nên Tổ chức Foundation."
    },
    {
      id: "vt-06",
      title: "Neuromancer — Người Mạng",
      author: "William Gibson",
      category: "vien-tuong",
      price: 178000,
      pages: 304,
      year: 2023,
      publisher: "NXB Trẻ",
      featuredOrder: 38,
      cover: "https://covers.openlibrary.org/b/isbn/9780441569595-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/0441012035-L.jpg",
      description: "Tác phẩm đặt nền móng cho dòng Cyberpunk về hacker Case dấn thân vào phi vụ xâm nhập trí tuệ nhân tạo."
    },
    {
      id: "vt-07",
      title: "451 Độ F (Fahrenheit 451)",
      author: "Ray Bradbury",
      category: "vien-tuong",
      price: 135000,
      pages: 256,
      year: 2024,
      publisher: "NXB Văn Học",
      featuredOrder: 39,
      cover: "https://covers.openlibrary.org/b/isbn/9780812415551-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780552092388-L.jpg",
      description: "Thế giới tương lai nơi sách bị cấm và 'lính cứu hỏa' có nhiệm vụ đốt cháy mọi cuốn sách tìm thấy."
    },
    {
      id: "vt-08",
      title: "Người Về Từ Sao Hỏa",
      author: "Andy Weir",
      category: "vien-tuong",
      price: 192000,
      pages: 440,
      year: 2024,
      publisher: "NXB Thế Giới",
      featuredOrder: 40,
      cover: "https://covers.openlibrary.org/b/isbn/9780804139021-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780553418026-L.jpg",
      description: "Phi hành gia Mark Watney bị bỏ lại trên Sao Hỏa và cuộc đấu trí khoa học nghẹt thở để sống sót trở về Trái Đất."
    },

    // --- BỔ SUNG HIỆN SINH (+4 CUỐN) ---
    {
      id: "hs-05",
      title: "Dịch Hạch",
      author: "Albert Camus",
      category: "hien-sinh",
      price: 142000,
      pages: 336,
      year: 2024,
      publisher: "NXB Văn Học",
      featuredOrder: 41,
      cover: "https://covers.openlibrary.org/b/isbn/9780679720218-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780394712581-L.jpg",
      description: "Câu chuyện về thành phố Oran bị cô lập vì dịch bệnh và tinh thần liên đới của con người trước cái chết."
    },
    {
      id: "hs-06",
      title: "Hóa Thân",
      author: "Franz Kafka",
      category: "hien-sinh",
      price: 92000,
      pages: 168,
      year: 2024,
      publisher: "NXB Hội Nhà Văn",
      featuredOrder: 42,
      cover: "https://covers.openlibrary.org/b/isbn/9780393923209-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780812985146-L.jpg",
      description: "Một sáng thức dậy, Gregor Samsa thấy mình biến thành loài côn trùng khổng lồ và đối diện sự ghẻ lạnh của chính gia đình."
    },
    {
      id: "hs-07",
      title: "Siddhartha — Câu Chuyện Dòng Sông",
      author: "Hermann Hesse",
      category: "hien-sinh",
      price: 108000,
      pages: 204,
      year: 2024,
      publisher: "NXB Văn Học",
      featuredOrder: 43,
      cover: "https://covers.openlibrary.org/b/isbn/9780553208849-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9780486406534-L.jpg",
      description: "Hành trình tự vấn và giác ngộ của chàng trai Siddhartha qua trải nghiệm, khổ đau và lắng nghe tiếng nói dòng sông."
    },
    {
      id: "hs-08",
      title: "Bên Kia Thiện Ác",
      author: "Friedrich Nietzsche",
      category: "hien-sinh",
      price: 165000,
      pages: 320,
      year: 2023,
      publisher: "NXB Tri Thức",
      featuredOrder: 44,
      cover: "https://covers.openlibrary.org/b/isbn/9780140449235-L.jpg",
      fallbackCover: "https://covers.openlibrary.org/b/isbn/9781595400727-L.jpg",
      description: "Tác phẩm triết học sắc bén chất vấn các giá trị đạo đức truyền thống và đề xuất tinh thần tự do sáng tạo giá trị mới."
    }
  ];

  // Trạng thái ứng dụng
  const state = {
    category: "all",
    searchQuery: "",
    sortBy: "featured",
    cart: loadCart(),
    appliedPromo: null
  };

  // Tham chiếu DOM
  const els = {
    bookGrid: document.getElementById("book-grid"),
    emptyState: document.getElementById("empty-state"),
    catalogHeading: document.getElementById("catalog-heading"),
    catalogSummary: document.getElementById("catalog-summary"),
    searchInput: document.getElementById("search-input"),
    sortSelect: document.getElementById("sort-select"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    navLinks: document.querySelectorAll(".nav-link"),
    categoryPills: document.querySelectorAll(".cat-pill"),
    footerCatBtns: document.querySelectorAll(".footer-cat-btn"),

    cartCount: document.getElementById("cart-count"),
    openCartBtn: document.getElementById("open-cart-btn"),
    heroCheckoutBtn: document.getElementById("hero-checkout-btn"),
    closeCartBtn: document.getElementById("close-cart-btn"),
    cartBackdrop: document.getElementById("cart-backdrop"),
    cartDrawer: document.getElementById("cart-drawer"),
    drawerCartItems: document.getElementById("drawer-cart-items"),
    drawerSubtotal: document.getElementById("drawer-subtotal"),
    drawerShipping: document.getElementById("drawer-shipping"),
    drawerTotal: document.getElementById("drawer-total"),
    proceedCheckoutBtn: document.getElementById("proceed-checkout-btn"),

    inlineCartList: document.getElementById("inline-cart-list"),
    clearCartInline: document.getElementById("clear-cart-inline"),
    promoInput: document.getElementById("promo-input"),
    applyPromoBtn: document.getElementById("apply-promo-btn"),
    promoFeedback: document.getElementById("promo-feedback"),
    summaryTotalQty: document.getElementById("summary-total-qty"),
    summarySubtotal: document.getElementById("summary-subtotal"),
    discountRow: document.getElementById("discount-row"),
    discountCodeLabel: document.getElementById("discount-code-label"),
    summaryDiscount: document.getElementById("summary-discount"),
    summaryShipping: document.getElementById("summary-shipping"),
    shippingHint: document.getElementById("shipping-hint"),
    summaryTotal: document.getElementById("summary-total"),
    btnOrderTotal: document.getElementById("btn-order-total"),

    checkoutForm: document.getElementById("checkout-form"),
    formAlert: document.getElementById("form-alert"),
    customerName: document.getElementById("customer-name"),
    customerPhone: document.getElementById("customer-phone"),
    customerEmail: document.getElementById("customer-email"),
    shippingCity: document.getElementById("shipping-city"),
    shippingDistrict: document.getElementById("shipping-district"),
    shippingAddress: document.getElementById("shipping-address"),
    shippingNote: document.getElementById("shipping-note"),

    bookModalBackdrop: document.getElementById("book-modal-backdrop"),
    bookModalContent: document.getElementById("book-modal-content"),
    closeBookModal: document.getElementById("close-book-modal"),

    orderModalBackdrop: document.getElementById("order-modal-backdrop"),
    orderSuccessContent: document.getElementById("order-success-content"),
    closeOrderModal: document.getElementById("close-order-modal"),

    promoNotification: document.getElementById("promo-notification"),
    claimFirstOrderBtn: document.getElementById("claim-first-order-btn"),
    dismissPromoNotif: document.getElementById("dismiss-promo-notif"),
    closePromoNotif: document.getElementById("close-promo-notif"),

    toastContainer: document.getElementById("toast-container")
  };

  /* ---------- Tiện ích ---------- */

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function formatVND(amount) {
    return new Intl.NumberFormat("vi-VN").format(amount) + " \u20ab";
  }

  function normalizeText(text) {
    return String(text)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\u0111/g, "d")
      .replace(/\u0110/g, "D")
      .toLowerCase()
      .trim();
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item) =>
          item &&
          typeof item.bookId === "string" &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0 &&
          BOOKS.some((b) => b.id === item.bookId)
      );
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }

  function getBookById(bookId) {
    return BOOKS.find((book) => book.id === bookId) || null;
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 2600);
  }

  /* ---------- Tính toán giỏ hàng & tổng tiền ---------- */

  function calculateTotals() {
    let totalQty = 0;
    let subtotal = 0;

    for (const item of state.cart) {
      const book = getBookById(item.bookId);
      if (!book) continue;
      totalQty += item.quantity;
      subtotal += book.price * item.quantity;
    }

    let discount = 0;
    if (state.appliedPromo && subtotal > 0) {
      discount = state.appliedPromo.calcDiscount(subtotal);
    }

    const afterDiscount = Math.max(0, subtotal - discount);
    const shipping =
      subtotal === 0
        ? 0
        : subtotal >= FREE_SHIPPING_THRESHOLD
          ? 0
          : STANDARD_SHIPPING_FEE;

    const total = afterDiscount + shipping;

    return { totalQty, subtotal, discount, shipping, total };
  }

  /* ---------- Render Danh mục sách ---------- */

  function updateCategoryCounts() {
    const counts = {
      "all": BOOKS.length,
      "dac-ban": 0,
      "van-hoc": 0,
      "cong-nghe": 0,
      "vien-tuong": 0,
      "hien-sinh": 0
    };

    BOOKS.forEach((b) => {
      if (counts[b.category] !== undefined) {
        counts[b.category] += 1;
      }
    });

    Object.entries(counts).forEach(([cat, count]) => {
      const badge = document.querySelector(`[data-count="${cat}"]`);
      if (badge) {
        badge.textContent = `${count} cuốn`;
      }
    });
  }

  function getFilteredBooks() {
    const normalizedQuery = normalizeText(state.searchQuery);

    const filtered = BOOKS.filter((book) => {
      const matchesCategory =
        state.category === "all" || book.category === state.category;

      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      const searchable = normalizeText(
        `${book.title} ${book.author} ${book.description} ${CATEGORY_META[book.category].chip}`
      );
      return searchable.includes(normalizedQuery);
    });

    filtered.sort((a, b) => {
      switch (state.sortBy) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "title-asc":
          return a.title.localeCompare(b.title, "vi");
        case "featured":
        default:
          return a.featuredOrder - b.featuredOrder;
      }
    });

    return filtered;
  }

  function renderBookCoverHtml(book, extraClass = "") {
    const chipLabel = CATEGORY_META[book.category].chip;
    const classes = ["book-cover", `cover-${escapeHtml(book.category)}`, extraClass]
      .filter(Boolean)
      .join(" ");

    return `
      <div class="${classes}">
        <img
          class="book-cover-img"
          src="${escapeHtml(book.cover)}"
          data-fallback="${escapeHtml(book.fallbackCover || "")}"
          alt="Bìa sách ${escapeHtml(book.title)} - ${escapeHtml(book.author)}"
          loading="lazy"
        >
        <div class="book-cover-fallback">
          <span class="cover-badge">${escapeHtml(chipLabel)}</span>
          <h3 class="cover-title">${escapeHtml(book.title)}</h3>
          <p class="cover-author">${escapeHtml(book.author)}</p>
        </div>
      </div>
    `;
  }

  function bindCoverImages(rootEl) {
    if (!rootEl) return;
    const imgs = rootEl.querySelectorAll(".book-cover-img");
    imgs.forEach((img) => {
      const container = img.closest(".book-cover");
      const tryFallbackOrHide = () => {
        const fb = img.dataset.fallback;
        if (fb && img.dataset.triedFallback !== "1") {
          img.dataset.triedFallback = "1";
          img.src = fb;
          return;
        }
        img.remove();
        if (container) container.classList.remove("has-image");
      };

      const handleLoad = () => {
        // Open Library trả ảnh 1x1 nếu không có bìa cho ISBN đó
        if (img.naturalWidth <= 1 || img.naturalHeight <= 1) {
          tryFallbackOrHide();
        } else if (container) {
          container.classList.add("has-image");
        }
      };

      if (img.complete) {
        handleLoad();
      } else {
        img.addEventListener("load", handleLoad);
        img.addEventListener("error", tryFallbackOrHide);
      }
    });
  }

  function renderCatalog() {
    const books = getFilteredBooks();
    const meta = CATEGORY_META[state.category] || CATEGORY_META.all;

    els.catalogHeading.textContent = meta.label;
    els.catalogSummary.textContent = state.searchQuery.trim()
      ? `Tìm thấy ${books.length} tác phẩm cho "${state.searchQuery.trim()}"`
      : `Hiển thị ${books.length} tác phẩm được tuyển chọn`;

    if (books.length === 0) {
      els.bookGrid.innerHTML = "";
      els.emptyState.classList.remove("hidden");
      return;
    }

    els.emptyState.classList.add("hidden");

    els.bookGrid.innerHTML = books
      .map((book) => {
        const chipLabel = CATEGORY_META[book.category].chip;
        const chipClass = book.category === "dac-ban" ? "genre-chip genre-chip-special" : "genre-chip";
        return `
          <article class="book-card" data-book-id="${escapeHtml(book.id)}">
            <div class="book-cover-wrap" data-action="inspect" data-book-id="${escapeHtml(book.id)}" title="Xem chi tiết sách">
              <span class="${chipClass}">${escapeHtml(chipLabel)}</span>
              ${renderBookCoverHtml(book)}
            </div>
            <div class="book-body">
              <h3 class="book-title">
                <button type="button" class="book-title-btn" data-action="inspect" data-book-id="${escapeHtml(book.id)}">
                  ${escapeHtml(book.title)}
                </button>
              </h3>
              <p class="book-author">${escapeHtml(book.author)}</p>
              <p class="book-excerpt">${escapeHtml(book.description)}</p>
              <div class="book-footer">
                <span class="book-price">${formatVND(book.price)}</span>
                <button type="button" class="add-cart-btn" data-action="add" data-book-id="${escapeHtml(book.id)}">
                  + Thêm vào giỏ
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    bindCoverImages(els.bookGrid);
  }

  /* ---------- Quản lý Giỏ hàng ---------- */

  function addToCart(bookId, quantity = 1) {
    const book = getBookById(bookId);
    if (!book) return;

    const existing = state.cart.find((item) => item.bookId === bookId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      state.cart.push({ bookId, quantity });
    }

    saveCart();
    renderCartUI();
    showToast(`Đã thêm "${book.title}" vào giỏ hàng`);
  }

  function updateQuantity(bookId, delta) {
    const index = state.cart.findIndex((item) => item.bookId === bookId);
    if (index === -1) return;

    state.cart[index].quantity += delta;
    if (state.cart[index].quantity <= 0) {
      state.cart.splice(index, 1);
    }

    saveCart();
    renderCartUI();
  }

  function removeFromCart(bookId) {
    state.cart = state.cart.filter((item) => item.bookId !== bookId);
    saveCart();
    renderCartUI();
  }

  function clearCart() {
    if (state.cart.length === 0) return;
    state.cart = [];
    state.appliedPromo = null;
    els.promoInput.value = "";
    els.promoFeedback.textContent = "";
    els.promoFeedback.className = "promo-feedback";
    saveCart();
    renderCartUI();
  }

  function buildCartItemsHtml() {
    if (state.cart.length === 0) {
      return `
        <div class="cart-empty-box">
          <p>Giỏ hàng của bạn đang trống.</p>
          <a href="#catalog" class="btn btn-outline btn-sm" id="empty-browse-link">Chọn sách ngay</a>
        </div>
      `;
    }

    return state.cart
      .map((item) => {
        const book = getBookById(item.bookId);
        if (!book) return "";
        const lineTotal = book.price * item.quantity;
        const genreLabel = CATEGORY_META[book.category].chip;

        return `
          <div class="cart-item-row" data-book-id="${escapeHtml(book.id)}">
            ${renderBookCoverHtml(book, "cart-item-thumb")}
            <div class="cart-item-info">
              <h4>${escapeHtml(book.title)}</h4>
              <p class="cart-item-meta">${escapeHtml(book.author)} &bull; ${escapeHtml(genreLabel)}</p>
              <span class="cart-item-unit">${formatVND(book.price)} / cuốn</span>
            </div>
            <div class="cart-item-controls">
              <div class="qty-stepper" aria-label="Điều chỉnh số lượng">
                <button type="button" class="qty-btn" data-cart-action="dec" data-book-id="${escapeHtml(book.id)}" aria-label="Giảm số lượng">&minus;</button>
                <span class="qty-value">${item.quantity}</span>
                <button type="button" class="qty-btn" data-cart-action="inc" data-book-id="${escapeHtml(book.id)}" aria-label="Tăng số lượng">+</button>
              </div>
              <div class="item-line-actions">
                <span class="item-subtotal">${formatVND(lineTotal)}</span>
                <button type="button" class="remove-item-btn" data-cart-action="remove" data-book-id="${escapeHtml(book.id)}">Xóa</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderCartUI() {
    const totals = calculateTotals();
    const itemsHtml = buildCartItemsHtml();

    els.cartCount.textContent = String(totals.totalQty);
    els.inlineCartList.innerHTML = itemsHtml;
    els.drawerCartItems.innerHTML = itemsHtml;
    bindCoverImages(els.inlineCartList);
    bindCoverImages(els.drawerCartItems);

    // Cập nhật phần tính tổng inline (khu vực thanh toán)
    els.summaryTotalQty.textContent = `${totals.totalQty} cuốn`;
    els.summarySubtotal.textContent = formatVND(totals.subtotal);
    els.summaryShipping.textContent =
      totals.subtotal > 0 && totals.shipping === 0
        ? "Miễn phí"
        : formatVND(totals.shipping);
    els.summaryTotal.textContent = formatVND(totals.total);
    els.btnOrderTotal.textContent = formatVND(totals.total);

    if (totals.discount > 0 && state.appliedPromo) {
      els.discountRow.hidden = false;
      els.discountCodeLabel.textContent = state.appliedPromo.code;
      els.summaryDiscount.textContent = `-${formatVND(totals.discount)}`;
    } else {
      els.discountRow.hidden = true;
    }

    if (totals.subtotal > 0 && totals.subtotal < FREE_SHIPPING_THRESHOLD) {
      const remaining = FREE_SHIPPING_THRESHOLD - totals.subtotal;
      els.shippingHint.textContent = `Mua thêm ${formatVND(remaining)} để được miễn phí vận chuyển toàn quốc.`;
    } else if (totals.subtotal >= FREE_SHIPPING_THRESHOLD) {
      els.shippingHint.textContent = "Đơn hàng của bạn đã đủ điều kiện miễn phí vận chuyển.";
    } else {
      els.shippingHint.textContent = "";
    }

    // Cập nhật drawer giỏ hàng
    els.drawerSubtotal.textContent = formatVND(totals.subtotal);
    els.drawerShipping.textContent =
      totals.subtotal > 0 && totals.shipping === 0
        ? "Miễn phí"
        : formatVND(totals.shipping);
    els.drawerTotal.textContent = formatVND(totals.total);
  }

  /* ---------- Drawer & Modals ---------- */

  function openCartDrawer() {
    els.cartBackdrop.hidden = false;
    els.cartDrawer.classList.add("open");
    els.cartDrawer.setAttribute("aria-hidden", "false");
    els.openCartBtn.setAttribute("aria-expanded", "true");
  }

  function closeCartDrawer() {
    els.cartDrawer.classList.remove("open");
    els.cartDrawer.setAttribute("aria-hidden", "true");
    els.openCartBtn.setAttribute("aria-expanded", "false");
    els.cartBackdrop.hidden = true;
  }

  function openBookModal(bookId) {
    const book = getBookById(bookId);
    if (!book) return;

    const genreLabel = CATEGORY_META[book.category].chip;
    let modalQty = 1;

    els.bookModalContent.innerHTML = `
      <div class="book-modal-grid">
        ${renderBookCoverHtml(book, "book-modal-cover")}
        <div>
          <span class="eyebrow">${escapeHtml(genreLabel)}</span>
          <h2 id="modal-book-title" class="section-title">${escapeHtml(book.title)}</h2>
          <p class="book-author">Tác giả: <strong>${escapeHtml(book.author)}</strong></p>
          <p>${escapeHtml(book.description)}</p>
          <div class="modal-meta-list">
            <div><span>Nhà xuất bản</span><strong>${escapeHtml(book.publisher)}</strong></div>
            <div><span>Năm xuất bản</span><strong>${book.year}</strong></div>
            <div><span>Số trang</span><strong>${book.pages} trang</strong></div>
            <div><span>Đơn giá</span><strong>${formatVND(book.price)}</strong></div>
          </div>
          <div class="modal-actions">
            <div class="qty-stepper">
              <button type="button" class="qty-btn" id="modal-qty-dec" aria-label="Giảm">&minus;</button>
              <span class="qty-value" id="modal-qty-val">1</span>
              <button type="button" class="qty-btn" id="modal-qty-inc" aria-label="Tăng">+</button>
            </div>
            <button type="button" class="btn btn-primary" id="modal-add-btn">
              Thêm vào giỏ hàng
            </button>
          </div>
        </div>
      </div>
    `;

    const qtyValEl = document.getElementById("modal-qty-val");
    document.getElementById("modal-qty-dec").addEventListener("click", () => {
      if (modalQty > 1) {
        modalQty -= 1;
        qtyValEl.textContent = String(modalQty);
      }
    });
    document.getElementById("modal-qty-inc").addEventListener("click", () => {
      modalQty += 1;
      qtyValEl.textContent = String(modalQty);
    });
    document.getElementById("modal-add-btn").addEventListener("click", () => {
      addToCart(book.id, modalQty);
      closeBookModal();
    });

    bindCoverImages(els.bookModalContent);
    els.bookModalBackdrop.hidden = false;
  }

  function closeBookModal() {
    els.bookModalBackdrop.hidden = true;
  }

  function openOrderModal(order) {
    const itemsListHtml = order.items
      .map(
        (item) => `
        <li>
          <span>${escapeHtml(item.title)} &times; ${item.quantity}</span>
          <strong>${formatVND(item.price * item.quantity)}</strong>
        </li>
      `
      )
      .join("");

    const paymentText =
      order.payment === "BANK"
        ? "Chuyển khoản ngân hàng / VietQR"
        : "Thanh toán khi nhận hàng (COD)";

    els.orderSuccessContent.innerHTML = `
      <div class="order-success-head">
        <div class="success-badge">&#10003;</div>
        <h2 id="order-success-title">Đặt hàng thành công!</h2>
        <span class="order-code-pill">Mã đơn: ${escapeHtml(order.orderCode)}</span>
      </div>

      <div class="order-detail-card">
        <h4>Địa chỉ giao hàng</h4>
        <p><strong>${escapeHtml(order.name)}</strong> &bull; ${escapeHtml(order.phone)}</p>
        ${order.email ? `<p>Email: ${escapeHtml(order.email)}</p>` : ""}
        <p>${escapeHtml(order.address)}, ${escapeHtml(order.district)}, ${escapeHtml(order.city)}</p>
        ${order.note ? `<p>Ghi chú: ${escapeHtml(order.note)}</p>` : ""}
        <p>Thanh toán: <strong>${escapeHtml(paymentText)}</strong></p>
      </div>

      <div class="order-detail-card">
        <h4>Chi tiết sách đã đặt (${order.totals.totalQty} cuốn)</h4>
        <ul class="order-items-mini">
          ${itemsListHtml}
          <li>
            <span>Phí vận chuyển</span>
            <span>${order.totals.shipping === 0 ? "Miễn phí" : formatVND(order.totals.shipping)}</span>
          </li>
          ${
            order.totals.discount > 0
              ? `<li><span>Giảm giá</span><span>-${formatVND(order.totals.discount)}</span></li>`
              : ""
          }
          <li>
            <strong>Tổng thanh toán</strong>
            <strong>${formatVND(order.totals.total)}</strong>
          </li>
        </ul>
      </div>

      <button type="button" class="btn btn-primary btn-block" id="done-order-btn">
        Tiếp tục mua sắm
      </button>
    `;

    document.getElementById("done-order-btn").addEventListener("click", closeOrderModal);
    els.orderModalBackdrop.hidden = false;
  }

  function closeOrderModal() {
    els.orderModalBackdrop.hidden = true;
  }

  /* ---------- Chuyển thể loại & bộ lọc ---------- */

  function setActiveCategory(category, shouldScroll = false) {
    state.category = category;

    els.navLinks.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.category === category);
    });

    els.categoryPills.forEach((pill) => {
      const active = pill.dataset.category === category;
      pill.classList.toggle("active", active);
      pill.setAttribute("aria-selected", active ? "true" : "false");
    });

    renderCatalog();

    if (shouldScroll) {
      document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
    }
  }

  /* ---------- Mã giảm giá ---------- */

  function handleApplyPromo() {
    const rawCode = els.promoInput.value.trim().toUpperCase();
    if (!rawCode) {
      state.appliedPromo = null;
      els.promoFeedback.textContent = "Vui lòng nhập mã ưu đãi.";
      els.promoFeedback.className = "promo-feedback err";
      renderCartUI();
      return;
    }

    const promo = PROMO_CODES[rawCode];
    if (!promo) {
      state.appliedPromo = null;
      els.promoFeedback.textContent = "Mã ưu đãi không hợp lệ. Thử LEGIA10 hoặc SACH20.";
      els.promoFeedback.className = "promo-feedback err";
      renderCartUI();
      return;
    }

    const { subtotal } = calculateTotals();
    if (subtotal === 0) {
      els.promoFeedback.textContent = "Hãy thêm sách vào giỏ trước khi áp dụng mã.";
      els.promoFeedback.className = "promo-feedback err";
      return;
    }

    if (promo.calcDiscount(subtotal) === 0) {
      els.promoFeedback.textContent = `Mã ${promo.code} chỉ áp dụng cho đơn đạt điều kiện (${promo.description}).`;
      els.promoFeedback.className = "promo-feedback err";
      return;
    }

    state.appliedPromo = promo;
    els.promoFeedback.textContent = `Đã áp dụng ${promo.code}: ${promo.description}`;
    els.promoFeedback.className = "promo-feedback ok";
    renderCartUI();
  }

  /* ---------- Validate & Đặt hàng ---------- */

  function clearFieldErrors() {
    const errorIds = ["error-name", "error-phone", "error-email", "error-city", "error-district", "error-address"];
    errorIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = "";
    });

    [
      els.customerName,
      els.customerPhone,
      els.customerEmail,
      els.shippingCity,
      els.shippingDistrict,
      els.shippingAddress
    ].forEach((input) => input.classList.remove("invalid"));

    els.formAlert.hidden = true;
    els.formAlert.textContent = "";
  }

  function setFieldError(inputEl, errorId, message) {
    inputEl.classList.add("invalid");
    const errEl = document.getElementById(errorId);
    if (errEl) errEl.textContent = message;
  }

  function handleCheckoutSubmit(event) {
    event.preventDefault();
    clearFieldErrors();

    if (state.cart.length === 0) {
      els.formAlert.textContent = "Giỏ hàng đang trống. Vui lòng chọn ít nhất 1 cuốn sách trước khi đặt hàng.";
      els.formAlert.hidden = false;
      return;
    }

    const name = els.customerName.value.trim();
    const phone = els.customerPhone.value.replace(/\s+/g, "").trim();
    const email = els.customerEmail.value.trim();
    const city = els.shippingCity.value.trim();
    const district = els.shippingDistrict.value.trim();
    const address = els.shippingAddress.value.trim();
    const note = els.shippingNote.value.trim();
    const payment = els.checkoutForm.querySelector('input[name="payment"]:checked')?.value || "COD";

    let isValid = true;

    if (name.length < 2) {
      setFieldError(els.customerName, "error-name", "Vui lòng nhập họ và tên người nhận.");
      isValid = false;
    }

    const phoneRegex = /^(0|\+84)[0-9]{8,10}$/;
    if (!phoneRegex.test(phone)) {
      setFieldError(els.customerPhone, "error-phone", "Số điện thoại Việt Nam không hợp lệ (ví dụ: 0912345678).");
      isValid = false;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError(els.customerEmail, "error-email", "Địa chỉ email chưa đúng định dạng.");
      isValid = false;
    }

    if (!city) {
      setFieldError(els.shippingCity, "error-city", "Vui lòng chọn Tỉnh / Thành phố.");
      isValid = false;
    }

    if (district.length < 2) {
      setFieldError(els.shippingDistrict, "error-district", "Vui lòng nhập Quận / Huyện.");
      isValid = false;
    }

    if (address.length < 5) {
      setFieldError(els.shippingAddress, "error-address", "Vui lòng nhập số nhà, tên đường và phường/xã chi tiết.");
      isValid = false;
    }

    if (!isValid) {
      els.formAlert.textContent = "Vui lòng kiểm tra lại thông tin giao hàng được đánh dấu đỏ.";
      els.formAlert.hidden = false;
      return;
    }

    const totals = calculateTotals();
    const orderedItems = state.cart
      .map((item) => {
        const book = getBookById(item.bookId);
        return book
          ? { title: book.title, price: book.price, quantity: item.quantity }
          : null;
      })
      .filter(Boolean);

    const orderCode = "LG-" + String(Date.now()).slice(-6);

    const order = {
      orderCode,
      name,
      phone,
      email,
      city,
      district,
      address,
      note,
      payment,
      items: orderedItems,
      totals
    };

    // Xóa giỏ hàng & reset form sau khi đặt thành công
    state.cart = [];
    state.appliedPromo = null;
    els.promoInput.value = "";
    els.promoFeedback.textContent = "";
    els.promoFeedback.className = "promo-feedback";
    saveCart();
    renderCartUI();
    els.checkoutForm.reset();

    openOrderModal(order);
  }

  /* ---------- Đăng ký sự kiện ---------- */

  function bindEvents() {
    els.navLinks.forEach((btn) => {
      btn.addEventListener("click", () => setActiveCategory(btn.dataset.category, true));
    });

    els.categoryPills.forEach((pill) => {
      pill.addEventListener("click", () => setActiveCategory(pill.dataset.category, false));
    });

    els.footerCatBtns.forEach((btn) => {
      btn.addEventListener("click", () => setActiveCategory(btn.dataset.category, true));
    });

    els.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderCatalog();
    });

    els.sortSelect.addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      renderCatalog();
    });

    els.resetFiltersBtn.addEventListener("click", () => {
      state.searchQuery = "";
      els.searchInput.value = "";
      state.sortBy = "featured";
      els.sortSelect.value = "featured";
      setActiveCategory("all", false);
    });

    // Event delegation trên lưới sách
    els.bookGrid.addEventListener("click", (e) => {
      const target = e.target.closest("[data-action]");
      if (!target) return;
      const { action, bookId } = target.dataset;
      if (action === "add") {
        addToCart(bookId, 1);
      } else if (action === "inspect") {
        openBookModal(bookId);
      }
    });

    // Event delegation cho cả inline cart và drawer cart
    const handleCartClick = (e) => {
      const emptyBrowse = e.target.closest("#empty-browse-link");
      if (emptyBrowse) {
        closeCartDrawer();
        return;
      }

      const btn = e.target.closest("[data-cart-action]");
      if (!btn) return;
      const { cartAction, bookId } = btn.dataset;
      if (cartAction === "inc") updateQuantity(bookId, 1);
      if (cartAction === "dec") updateQuantity(bookId, -1);
      if (cartAction === "remove") removeFromCart(bookId);
    };

    els.inlineCartList.addEventListener("click", handleCartClick);
    els.drawerCartItems.addEventListener("click", handleCartClick);

    els.clearCartInline.addEventListener("click", clearCart);
    els.applyPromoBtn.addEventListener("click", handleApplyPromo);

    // Drawer controls
    els.openCartBtn.addEventListener("click", openCartDrawer);
    els.heroCheckoutBtn.addEventListener("click", openCartDrawer);
    els.closeCartBtn.addEventListener("click", closeCartDrawer);
    els.cartBackdrop.addEventListener("click", closeCartDrawer);

    els.proceedCheckoutBtn.addEventListener("click", () => {
      closeCartDrawer();
      document.getElementById("checkout-section").scrollIntoView({ behavior: "smooth" });
      setTimeout(() => els.customerName.focus(), 350);
    });

    // Modals
    els.closeBookModal.addEventListener("click", closeBookModal);
    els.bookModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.bookModalBackdrop) closeBookModal();
    });

    els.closeOrderModal.addEventListener("click", closeOrderModal);
    els.orderModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.orderModalBackdrop) closeOrderModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeCartDrawer();
        closeBookModal();
        closeOrderModal();
      }
    });

    els.checkoutForm.addEventListener("submit", handleCheckoutSubmit);

    if (els.claimFirstOrderBtn) {
      els.claimFirstOrderBtn.addEventListener("click", claimFirstOrderDiscount);
    }
    if (els.dismissPromoNotif) {
      els.dismissPromoNotif.addEventListener("click", dismissPromoNotification);
    }
    if (els.closePromoNotif) {
      els.closePromoNotif.addEventListener("click", dismissPromoNotification);
    }
  }

  function dismissPromoNotification() {
    if (els.promoNotification) {
      els.promoNotification.hidden = true;
    }
    try {
      sessionStorage.setItem("legia_promo_notif_dismissed", "1");
    } catch {
      // Bỏ qua nếu trình duyệt chặn sessionStorage
    }
  }

  function claimFirstOrderDiscount() {
    state.appliedPromo = PROMO_CODES.LEGIA10;
    els.promoInput.value = "LEGIA10";
    els.promoFeedback.textContent = "Đã áp dụng LEGIA10: Giảm 10% cho lần mua đầu tiên";
    els.promoFeedback.className = "promo-feedback ok";
    renderCartUI();
    dismissPromoNotification();
    showToast("Đã kích hoạt ưu đãi giảm 10% cho lần mua đầu tiên!");
  }

  function initPromoNotification() {
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem("legia_promo_notif_dismissed") === "1";
    } catch {
      dismissed = false;
    }

    if (dismissed && els.promoNotification) {
      els.promoNotification.hidden = true;
    }

    showToast("Thông báo: Giảm 10% cho lần mua đầu tiên (mã LEGIA10)");
  }

  function bindShowcaseImages() {
    document.querySelectorAll(".showcase-img").forEach((img) => {
      const check = () => {
        if (img.naturalWidth <= 1 || img.naturalHeight <= 1) {
          img.remove();
        }
      };
      if (img.complete) {
        check();
      } else {
        img.addEventListener("load", check);
        img.addEventListener("error", () => img.remove());
      }
    });
  }

  /* ---------- Khởi tạo ---------- */

  function init() {
    updateCategoryCounts();
    renderCatalog();
    renderCartUI();
    bindShowcaseImages();
    bindEvents();
    initPromoNotification();
  }

  init();
})();
