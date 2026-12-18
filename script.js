/* ==========================================================================
   Lê Gia Thư Quán — Logic ứng dụng bán sách (JavaScript thuần)
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "le_gia_thu_quan_cart_v1";
  const BOOK_REVIEWS_KEY = "le_gia_thu_quan_book_reviews_v1";
  const SITE_FEEDBACK_KEY = "le_gia_thu_quan_site_feedback_v1";
  const HELPFUL_VOTES_KEY = "le_gia_thu_quan_helpful_v1";
  const FIRST_FEEDBACK_VOUCHER_KEY = "le_gia_thu_quan_feedback_voucher_v1";
  const FREE_SHIPPING_THRESHOLD = 300000;
  const STANDARD_SHIPPING_FEE = 30000;

  const STAR_LABELS = {
    1: "1/5 — Cần cải thiện",
    2: "2/5 — Chưa ấn tượng",
    3: "3/5 — Khá ổn",
    4: "4/5 — Rất hay",
    5: "5/5 — Xuất sắc"
  };

  const DEFAULT_BOOK_REVIEWS = [
    {
      id: "rev-1",
      bookId: "db-01",
      author: "Nguyễn Minh Khuê",
      rating: 5,
      comment: "Ấn bản Đặc Bản Hoàng Tử Bé bìa cứng rất chắc tay, tranh màu thủy mặc sắc nét và có hộp đựng giữ sách cực kỳ đẹp.",
      date: "08/12/2026"
    },
    {
      id: "rev-2",
      bookId: "cn-01",
      author: "Phạm Quốc Dũng",
      rating: 5,
      comment: "Cuốn Clean Code dịch rõ ý, ví dụ minh họa giữ được tinh thần gốc. Rất hữu ích cho kỹ sư phần mềm muốn chuẩn hóa code.",
      date: "06/12/2026"
    },
    {
      id: "rev-3",
      bookId: "vt-01",
      author: "Trần Hải Đăng",
      rating: 5,
      comment: "Xứ Cát (Dune) xây dựng thế giới đồ sộ từ sinh thái đến chính trị. Đọc bản giấy dày dặn cầm rất đã tay.",
      date: "04/12/2026"
    },
    {
      id: "rev-4",
      bookId: "vh-01",
      author: "Lê Thu Hà",
      rating: 4,
      comment: "Số Đỏ đọc lại vẫn thấy giọng văn trào phúng bậc thầy. Giấy in mịn, chữ rõ, đóng gói cẩn thận.",
      date: "02/12/2026"
    },
    {
      id: "rev-5",
      bookId: "hs-03",
      author: "Võ Hoàng Nam",
      rating: 5,
      comment: "Đi Tìm Lẽ Sống là cuốn sách giúp mình thay đổi góc nhìn khi gặp áp lực công việc. Rất đáng có trên giá sách.",
      date: "29/11/2026"
    },
    {
      id: "rev-6",
      bookId: "db-06",
      author: "Đặng Ngọc Ánh",
      rating: 4,
      comment: "Đặc Bản Dế Mèn tranh màu rất sinh động, mình mua làm quà tặng cho cháu mà cả nhà đều thích.",
      date: "26/11/2026"
    }
  ];

  const DEFAULT_SITE_FEEDBACK = [
    {
      id: "fb-1",
      author: "Hoàng Anh Tuấn",
      topic: "Giỏ hàng & Tính tiền",
      type: "Trải nghiệm tốt",
      status: "Đã ghi nhận",
      statusClass: "status-good",
      comment: "Phần giỏ hàng trượt và bảng tính tổng tiền ở dưới cập nhật tức thì khi tăng giảm số lượng, rất dễ theo dõi ngưỡng miễn phí vận chuyển 300.000 ₫.",
      date: "09/12/2026",
      helpful: 14
    },
    {
      id: "fb-2",
      author: "Nguyễn Ngọc Lan",
      topic: "Đề xuất tính năng mới",
      type: "Đề xuất cải tiến",
      status: "Đang triển khai",
      statusClass: "status-review",
      comment: "Trang web nên thêm nút 'Lưu vào danh sách yêu thích' ở mỗi cuốn sách để khách có thể đánh dấu sách Đặc Bản rồi quay lại mua sau.",
      date: "07/12/2026",
      helpful: 19
    },
    {
      id: "fb-3",
      author: "Bùi Đức Thịnh",
      topic: "Địa chỉ & Giao hàng",
      type: "Đề xuất cải tiến",
      status: "Đã cập nhật",
      statusClass: "status-done",
      comment: "Góp ý quy trình vận hành: sau khi xác nhận đặt hàng nên hiển thị tóm tắt đầy đủ địa chỉ nhận và mã đơn để khách chụp lại đối chiếu khi nhận hàng.",
      date: "05/12/2026",
      helpful: 11
    },
    {
      id: "fb-4",
      author: "Phạm Khánh Linh",
      topic: "Giao diện & Trải nghiệm",
      type: "Trải nghiệm tốt",
      status: "Đã ghi nhận",
      statusClass: "status-good",
      comment: "Tông màu giấy kem kết hợp xanh thư viện rất dịu mắt khi đọc lâu, các ảnh bìa sách thật nhìn chuyên nghiệp và dễ phân biệt từng thể loại.",
      date: "03/12/2026",
      helpful: 9
    }
  ];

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
    FEEDBACK10: {
      code: "FEEDBACK10",
      description: "Voucher 10% tri ân lần đầu viết feedback",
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
    appliedPromo: null,
    bookReviews: loadStoredList(BOOK_REVIEWS_KEY, DEFAULT_BOOK_REVIEWS),
    siteFeedback: loadStoredList(SITE_FEEDBACK_KEY, DEFAULT_SITE_FEEDBACK),
    helpfulVotes: loadHelpfulVotes(),
    selectedReviewStar: 5,
    reviewStarFilter: "all",
    feedbackTopicFilter: "all"
  };

  // Tham chiếu DOM
  const els = {
    specialBookGrid: document.getElementById("special-book-grid"),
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

    overallRatingAvg: document.getElementById("overall-rating-avg"),
    overallRatingStars: document.getElementById("overall-rating-stars"),
    overallRatingCount: document.getElementById("overall-rating-count"),
    ratingBreakdownBars: document.getElementById("rating-breakdown-bars"),
    bookReviewForm: document.getElementById("book-review-form"),
    reviewBookSelect: document.getElementById("review-book-select"),
    reviewStarPicker: document.getElementById("review-star-picker"),
    reviewStarLabel: document.getElementById("review-star-label"),
    reviewAuthor: document.getElementById("review-author"),
    reviewComment: document.getElementById("review-comment"),
    reviewFormAlert: document.getElementById("review-form-alert"),
    reviewStarFilters: document.getElementById("review-star-filters"),
    bookReviewsList: document.getElementById("book-reviews-list"),

    websiteFeedbackForm: document.getElementById("website-feedback-form"),
    feedbackAuthor: document.getElementById("feedback-author"),
    feedbackTopic: document.getElementById("feedback-topic"),
    feedbackContent: document.getElementById("feedback-content"),
    feedbackFormAlert: document.getElementById("feedback-form-alert"),
    feedbackTopicFilters: document.getElementById("feedback-topic-filters"),
    websiteFeedbackList: document.getElementById("website-feedback-list"),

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

  function loadStoredList(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback.map((entry) => ({ ...entry }));
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : fallback.map((entry) => ({ ...entry }));
    } catch {
      return fallback.map((entry) => ({ ...entry }));
    }
  }

  function saveStoredData(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }

  function loadHelpfulVotes() {
    try {
      const raw = localStorage.getItem(HELPFUL_VOTES_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function formatTodayDate() {
    const now = new Date();
    const d = String(now.getDate()).padStart(2, "0");
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const y = now.getFullYear();
    return `${d}/${m}/${y}`;
  }

  function getInitials(name) {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "ĐG";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function renderStarsText(rating) {
    const rounded = Math.max(0, Math.min(5, Math.round(rating)));
    return "\u2605".repeat(rounded) + "\u2606".repeat(5 - rounded);
  }

  function getBookRatingStats(bookId) {
    const reviews = state.bookReviews.filter((rev) => rev.bookId === bookId);
    if (reviews.length === 0) return { avg: 0, count: 0, reviews };
    const sum = reviews.reduce((acc, rev) => acc + rev.rating, 0);
    return {
      avg: (sum / reviews.length).toFixed(1),
      count: reviews.length,
      reviews
    };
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

  function showToast(message, variant = "") {
    const toast = document.createElement("div");
    toast.className = variant ? `toast toast-${variant}` : "toast";
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, variant === "voucher" ? 4500 : 2800);
  }

  function claimFirstFeedbackVoucher() {
    let alreadyAwarded = false;
    try {
      alreadyAwarded = localStorage.getItem(FIRST_FEEDBACK_VOUCHER_KEY) === "1";
      if (!alreadyAwarded) {
        localStorage.setItem(FIRST_FEEDBACK_VOUCHER_KEY, "1");
      }
    } catch {
      alreadyAwarded = false;
    }
    return !alreadyAwarded;
  }

  function applyPromoCodeByKey(codeKey) {
    const promo = PROMO_CODES[codeKey];
    if (!promo) return;
    state.appliedPromo = promo;
    if (els.promoInput) els.promoInput.value = promo.code;
    if (els.promoFeedback) {
      els.promoFeedback.textContent = `Đã áp dụng ${promo.code}: ${promo.description}`;
      els.promoFeedback.className = "promo-feedback ok";
    }
    renderCartUI();
    showToast(`Đã áp dụng voucher giảm 10% (${promo.code}) vào giỏ hàng!`, "voucher");
  }

  function syncStarPickerVisual(pickerEl, labelEl, selectedStar, hoverStar = 0) {
    if (!pickerEl) return;
    const activeVal = hoverStar || selectedStar;
    pickerEl.querySelectorAll(".star-btn").forEach((btn) => {
      const val = Number(btn.dataset.star);
      btn.classList.toggle("active", val <= selectedStar);
      btn.classList.toggle("hovered", hoverStar > 0 && val <= hoverStar);
      btn.setAttribute("aria-checked", val === selectedStar ? "true" : "false");
    });
    if (labelEl) {
      labelEl.textContent = STAR_LABELS[activeVal] || STAR_LABELS[5];
    }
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

  function renderBookCardHtml(book) {
    const chipLabel = CATEGORY_META[book.category].chip;
    const chipClass = book.category === "dac-ban" ? "genre-chip genre-chip-special" : "genre-chip";
    const stats = getBookRatingStats(book.id);
    const ratingHtml = stats.count > 0
      ? `<div class="book-rating-row" title="Đánh giá trung bình ${stats.avg}/5 sao">
           <span class="book-rating-stars">${renderStarsText(Number(stats.avg))}</span>
           <span class="book-rating-score">${stats.avg}</span>
           <span class="book-rating-count">(${stats.count})</span>
         </div>`
      : `<div class="book-rating-row">
           <span class="book-rating-count">Chưa có đánh giá</span>
         </div>`;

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
          ${ratingHtml}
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
  }

  function renderSpecialSection() {
    if (!els.specialBookGrid) return;
    const specialBooks = BOOKS.filter((book) => book.category === "dac-ban");
    els.specialBookGrid.innerHTML = specialBooks.map(renderBookCardHtml).join("");
    bindCoverImages(els.specialBookGrid);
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

    els.bookGrid.innerHTML = books.map(renderBookCardHtml).join("");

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

  function buildModalReviewsHtml(reviews) {
    if (reviews.length === 0) {
      return `<p class="catalog-subtitle">Chưa có đánh giá nào cho cuốn sách này. Hãy là người đầu tiên nhận xét!</p>`;
    }
    return reviews
      .slice(0, 5)
      .map(
        (rev) => `
          <div class="modal-review-item">
            <div class="modal-review-item-top">
              <strong>${escapeHtml(rev.author)}</strong>
              <span class="book-rating-stars">${renderStarsText(rev.rating)} (${rev.rating}/5)</span>
            </div>
            <p>${escapeHtml(rev.comment)}</p>
          </div>
        `
      )
      .join("");
  }

  function openBookModal(bookId) {
    const book = getBookById(bookId);
    if (!book) return;

    const genreLabel = CATEGORY_META[book.category].chip;
    const stats = getBookRatingStats(book.id);
    let modalQty = 1;
    let modalStar = 5;

    els.bookModalContent.innerHTML = `
      <div class="book-modal-grid">
        ${renderBookCoverHtml(book, "book-modal-cover")}
        <div>
          <span class="eyebrow">${escapeHtml(genreLabel)}</span>
          <h2 id="modal-book-title" class="section-title">${escapeHtml(book.title)}</h2>
          <p class="book-author">Tác giả: <strong>${escapeHtml(book.author)}</strong></p>
          <div id="modal-rating-summary">
            ${
              stats.count > 0
                ? `<div class="book-rating-row">
                     <span class="book-rating-stars">${renderStarsText(Number(stats.avg))}</span>
                     <span class="book-rating-score">${stats.avg}/5</span>
                     <span class="book-rating-count">(${stats.count} đánh giá)</span>
                   </div>`
                : ""
            }
          </div>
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
      <div class="modal-reviews-block">
        <div class="modal-reviews-head">
          <h4>Đánh giá từ độc giả</h4>
          <button type="button" class="btn btn-outline btn-sm" id="modal-write-review-btn" aria-expanded="false">
            Viết đánh giá 1–5 sao
          </button>
        </div>

        <div class="modal-review-panel" id="modal-review-panel" hidden>
          <div class="modal-review-panel-head">
            <strong>Viết đánh giá cho "${escapeHtml(book.title)}"</strong>
            <button type="button" class="text-btn" id="modal-review-cancel">Đóng</button>
          </div>

          <form id="modal-review-form" novalidate>
            <div class="modal-star-box">
              <span class="modal-star-box-label">Chọn số sao đánh giá (từ 1 đến 5 sao) <span class="req">*</span></span>
              <div class="star-picker-wrap">
                <div class="star-picker" id="modal-star-picker" role="radiogroup" aria-label="Chấm điểm sách từ 1 đến 5 sao">
                  <button type="button" class="star-btn active" data-star="1" aria-label="1 sao">&#9733;</button>
                  <button type="button" class="star-btn active" data-star="2" aria-label="2 sao">&#9733;</button>
                  <button type="button" class="star-btn active" data-star="3" aria-label="3 sao">&#9733;</button>
                  <button type="button" class="star-btn active" data-star="4" aria-label="4 sao">&#9733;</button>
                  <button type="button" class="star-btn active" data-star="5" aria-label="5 sao">&#9733;</button>
                </div>
                <span class="star-label-text" id="modal-star-label">5/5 — Xuất sắc</span>
              </div>
            </div>

            <div class="form-group">
              <label for="modal-review-author">Tên của bạn <span class="req">*</span></label>
              <input type="text" id="modal-review-author" placeholder="Ví dụ: Nguyễn Minh Anh" required>
            </div>

            <div class="form-group">
              <label for="modal-review-comment">Nhận xét về cuốn sách <span class="req">*</span></label>
              <textarea id="modal-review-comment" rows="3" placeholder="Chia sẻ cảm nhận của bạn sau khi đọc cuốn sách này..." required></textarea>
            </div>

            <p class="form-alert" id="modal-review-alert" role="alert" hidden></p>

            <div class="modal-review-form-actions">
              <button type="submit" class="btn btn-primary btn-sm">Gửi đánh giá</button>
            </div>
          </form>
        </div>

        <div class="modal-review-feedback-stack" id="modal-review-feedback-stack" hidden></div>

        <div id="modal-reviews-list">
          ${buildModalReviewsHtml(stats.reviews)}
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

    const writeBtn = document.getElementById("modal-write-review-btn");
    const reviewPanel = document.getElementById("modal-review-panel");
    const cancelBtn = document.getElementById("modal-review-cancel");
    const modalStarPicker = document.getElementById("modal-star-picker");
    const modalStarLabel = document.getElementById("modal-star-label");
    const modalReviewForm = document.getElementById("modal-review-form");
    const modalReviewAuthor = document.getElementById("modal-review-author");
    const modalReviewComment = document.getElementById("modal-review-comment");
    const modalReviewAlert = document.getElementById("modal-review-alert");
    const feedbackStack = document.getElementById("modal-review-feedback-stack");
    const reviewsListEl = document.getElementById("modal-reviews-list");
    const ratingSummaryEl = document.getElementById("modal-rating-summary");

    syncStarPickerVisual(modalStarPicker, modalStarLabel, modalStar);

    writeBtn.addEventListener("click", () => {
      const willOpen = reviewPanel.hidden;
      reviewPanel.hidden = !willOpen;
      writeBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
      if (willOpen) {
        feedbackStack.hidden = true;
        modalReviewAlert.hidden = true;
        reviewPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
        setTimeout(() => modalReviewAuthor.focus(), 180);
      }
    });

    cancelBtn.addEventListener("click", () => {
      reviewPanel.hidden = true;
      writeBtn.setAttribute("aria-expanded", "false");
    });

    modalStarPicker.addEventListener("click", (e) => {
      const btn = e.target.closest(".star-btn");
      if (!btn) return;
      modalStar = Number(btn.dataset.star) || 5;
      syncStarPickerVisual(modalStarPicker, modalStarLabel, modalStar);
    });

    modalStarPicker.addEventListener("mouseover", (e) => {
      const btn = e.target.closest(".star-btn");
      if (btn) syncStarPickerVisual(modalStarPicker, modalStarLabel, modalStar, Number(btn.dataset.star));
    });

    modalStarPicker.addEventListener("mouseleave", () => {
      syncStarPickerVisual(modalStarPicker, modalStarLabel, modalStar, 0);
    });

    modalReviewForm.addEventListener("submit", (e) => {
      e.preventDefault();
      modalReviewAlert.hidden = true;

      const author = modalReviewAuthor.value.trim();
      const comment = modalReviewComment.value.trim();

      if (author.length < 2 || comment.length < 5) {
        modalReviewAlert.textContent = "Vui lòng nhập tên (từ 2 ký tự) và nhận xét tối thiểu 5 ký tự.";
        modalReviewAlert.hidden = false;
        return;
      }

      const newReview = {
        id: "rev-" + Date.now(),
        bookId: book.id,
        author,
        rating: modalStar,
        comment,
        date: formatTodayDate()
      };

      state.bookReviews.unshift(newReview);
      saveStoredData(BOOK_REVIEWS_KEY, state.bookReviews);

      const updatedStats = getBookRatingStats(book.id);
      reviewsListEl.innerHTML = buildModalReviewsHtml(updatedStats.reviews);
      ratingSummaryEl.innerHTML = `
        <div class="book-rating-row">
          <span class="book-rating-stars">${renderStarsText(Number(updatedStats.avg))}</span>
          <span class="book-rating-score">${updatedStats.avg}/5</span>
          <span class="book-rating-count">(${updatedStats.count} đánh giá)</span>
        </div>
      `;

      modalReviewForm.reset();
      modalStar = 5;
      syncStarPickerVisual(modalStarPicker, modalStarLabel, modalStar);
      reviewPanel.hidden = true;
      writeBtn.setAttribute("aria-expanded", "false");

      const awardedVoucher = claimFirstFeedbackVoucher();
      feedbackStack.innerHTML = `
        <div class="modal-thankyou-banner" role="status">
          <span class="modal-thankyou-icon" aria-hidden="true">&#10003;</span>
          <div>
            <strong>Xin cảm ơn ${escapeHtml(author)}!</strong>
            <p>Đánh giá ${newReview.rating}/5 sao của bạn cho cuốn "${escapeHtml(book.title)}" đã được đăng thành công.</p>
          </div>
        </div>
        ${
          awardedVoucher
            ? `<div class="voucher-gift-card" role="status">
                 <div class="voucher-gift-info">
                   <span class="voucher-gift-emoji" aria-hidden="true">&#127873;</span>
                   <div>
                     <strong>Tặng bạn voucher giảm 10% cho lần đầu viết feedback!</strong>
                     <p>Dùng mã <span class="voucher-code-badge">FEEDBACK10</span> khi thanh toán để giảm ngay 10% đơn sách.</p>
                   </div>
                 </div>
                 <button type="button" class="btn btn-primary btn-sm" id="modal-apply-voucher-btn">Áp dụng voucher 10%</button>
               </div>`
            : ""
        }
      `;
      feedbackStack.hidden = false;

      if (awardedVoucher) {
        const applyVoucherBtn = document.getElementById("modal-apply-voucher-btn");
        if (applyVoucherBtn) {
          applyVoucherBtn.addEventListener("click", () => {
            applyPromoCodeByKey("FEEDBACK10");
            applyVoucherBtn.textContent = "Đã áp dụng FEEDBACK10";
            applyVoucherBtn.disabled = true;
          });
        }
      }

      renderBookReviews();
      renderSpecialSection();
      renderCatalog();

      showToast(`Xin cảm ơn ${author} đã đánh giá ${newReview.rating}/5 sao!`);
      if (awardedVoucher) {
        setTimeout(() => {
          showToast("Quà tặng: Tặng bạn voucher giảm 10% (Mã: FEEDBACK10) cho lần đầu viết feedback!", "voucher");
        }, 350);
      }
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
      if (!btn.dataset.category) return;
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

    // Event delegation trên lưới sách (cả mục Đặc Bản và danh mục chính)
    const handleBookGridClick = (e) => {
      const target = e.target.closest("[data-action]");
      if (!target) return;
      const { action, bookId } = target.dataset;
      if (action === "add") {
        addToCart(bookId, 1);
      } else if (action === "inspect") {
        openBookModal(bookId);
      }
    };

    els.bookGrid.addEventListener("click", handleBookGridClick);
    if (els.specialBookGrid) {
      els.specialBookGrid.addEventListener("click", handleBookGridClick);
    }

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

    bindCommunityEvents();
  }

  /* ---------- Đánh giá sách (1-5 sao) & Bình luận góp ý trang web ---------- */

  function populateReviewBookOptions() {
    if (!els.reviewBookSelect) return;
    const categoryOrder = ["dac-ban", "van-hoc", "cong-nghe", "vien-tuong", "hien-sinh"];

    els.reviewBookSelect.innerHTML = categoryOrder
      .map((cat) => {
        const label = CATEGORY_META[cat].label;
        const options = BOOKS.filter((b) => b.category === cat)
          .map(
            (b) =>
              `<option value="${escapeHtml(b.id)}">${escapeHtml(b.title)} — ${escapeHtml(b.author)}</option>`
          )
          .join("");
        return `<optgroup label="${escapeHtml(label)}">${options}</optgroup>`;
      })
      .join("");
  }

  function updateStarPickerVisual(hoverStar = 0) {
    syncStarPickerVisual(els.reviewStarPicker, els.reviewStarLabel, state.selectedReviewStar, hoverStar);
  }

  function renderBookReviews() {
    const total = state.bookReviews.length;
    const sum = state.bookReviews.reduce((acc, r) => acc + r.rating, 0);
    const avg = total > 0 ? (sum / total).toFixed(1) : "0.0";

    if (els.overallRatingAvg) els.overallRatingAvg.textContent = avg;
    if (els.overallRatingStars) els.overallRatingStars.textContent = renderStarsText(Number(avg));
    if (els.overallRatingCount) els.overallRatingCount.textContent = `${total} đánh giá`;

    if (els.ratingBreakdownBars) {
      const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
      state.bookReviews.forEach((r) => {
        if (counts[r.rating] !== undefined) counts[r.rating] += 1;
      });

      els.ratingBreakdownBars.innerHTML = [5, 4, 3, 2, 1]
        .map((star) => {
          const pct = total > 0 ? Math.round((counts[star] / total) * 100) : 0;
          return `
            <div class="rating-bar-row">
              <span>${star} &#9733;</span>
              <div class="rating-bar-track"><div class="rating-bar-fill" style="width: ${pct}%"></div></div>
              <span>${counts[star]}</span>
            </div>
          `;
        })
        .join("");
    }

    if (!els.bookReviewsList) return;

    const filtered = state.bookReviews.filter((r) => {
      if (state.reviewStarFilter === "all") return true;
      return r.rating === Number(state.reviewStarFilter);
    });

    if (filtered.length === 0) {
      els.bookReviewsList.innerHTML = `
        <div class="cart-empty-box">
          <p>Chưa có đánh giá nào ở mức ${escapeHtml(state.reviewStarFilter)} sao.</p>
        </div>
      `;
      return;
    }

    els.bookReviewsList.innerHTML = filtered
      .map((rev) => {
        const book = getBookById(rev.bookId);
        const bookTitle = book ? book.title : "Ấn phẩm Lê Gia Thư Quán";
        return `
          <article class="community-card">
            <div class="community-card-head">
              <div class="reviewer-meta">
                <span class="avatar-circle">${escapeHtml(getInitials(rev.author))}</span>
                <div>
                  <span class="reviewer-name">${escapeHtml(rev.author)}</span>
                  <span class="review-date">Đánh giá ngày ${escapeHtml(rev.date)}</span>
                </div>
              </div>
              <span class="book-rating-stars" title="${rev.rating}/5 sao">${renderStarsText(rev.rating)}</span>
            </div>
            ${
              book
                ? `<button type="button" class="book-ref-btn" data-inspect-book="${escapeHtml(book.id)}">Sách: ${escapeHtml(bookTitle)}</button>`
                : ""
            }
            <p class="community-card-body">${escapeHtml(rev.comment)}</p>
          </article>
        `;
      })
      .join("");
  }

  function renderWebsiteFeedback() {
    if (!els.websiteFeedbackList) return;

    const filtered = state.siteFeedback.filter((fb) => {
      if (state.feedbackTopicFilter === "all") return true;
      return fb.topic === state.feedbackTopicFilter;
    });

    if (filtered.length === 0) {
      els.websiteFeedbackList.innerHTML = `
        <div class="cart-empty-box">
          <p>Chưa có bình luận nào thuộc chủ đề này.</p>
        </div>
      `;
      return;
    }

    els.websiteFeedbackList.innerHTML = filtered
      .map((fb) => {
        const voted = state.helpfulVotes.includes(fb.id);
        return `
          <article class="community-card">
            <div class="community-card-head">
              <div class="reviewer-meta">
                <span class="avatar-circle warm">${escapeHtml(getInitials(fb.author))}</span>
                <div>
                  <span class="reviewer-name">${escapeHtml(fb.author)}</span>
                  <span class="review-date">${escapeHtml(fb.date)} &bull; ${escapeHtml(fb.type)}</span>
                </div>
              </div>
              <span class="status-badge ${escapeHtml(fb.statusClass || "status-review")}">${escapeHtml(fb.status)}</span>
            </div>
            <p class="community-card-body">${escapeHtml(fb.comment)}</p>
            <div class="community-card-foot">
              <span class="topic-tag">${escapeHtml(fb.topic)}</span>
              <button
                type="button"
                class="helpful-btn ${voted ? "voted" : ""}"
                data-helpful-id="${escapeHtml(fb.id)}"
                aria-pressed="${voted ? "true" : "false"}"
              >
                &#128077; Hữu ích (${fb.helpful})
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function handleBookReviewSubmit(e) {
    e.preventDefault();
    if (els.reviewFormAlert) els.reviewFormAlert.hidden = true;

    const bookId = els.reviewBookSelect ? els.reviewBookSelect.value : "";
    const author = els.reviewAuthor ? els.reviewAuthor.value.trim() : "";
    const comment = els.reviewComment ? els.reviewComment.value.trim() : "";
    const rating = state.selectedReviewStar;

    if (!bookId || author.length < 2 || comment.length < 8) {
      if (els.reviewFormAlert) {
        els.reviewFormAlert.textContent = "Vui lòng chọn sách, nhập tên (từ 2 ký tự) và nhận xét tối thiểu 8 ký tự.";
        els.reviewFormAlert.hidden = false;
      }
      return;
    }

    const newReview = {
      id: "rev-" + Date.now(),
      bookId,
      author,
      rating,
      comment,
      date: formatTodayDate()
    };

    state.bookReviews.unshift(newReview);
    saveStoredData(BOOK_REVIEWS_KEY, state.bookReviews);

    els.bookReviewForm.reset();
    state.selectedReviewStar = 5;
    updateStarPickerVisual();
    state.reviewStarFilter = "all";
    if (els.reviewStarFilters) {
      els.reviewStarFilters.querySelectorAll(".filter-chip").forEach((c) => {
        c.classList.toggle("active", c.dataset.starFilter === "all");
      });
    }

    renderBookReviews();
    renderSpecialSection();
    renderCatalog();

    const awardedVoucher = claimFirstFeedbackVoucher();
    showToast(`Xin cảm ơn ${author} đã đánh giá ${rating}/5 sao cho sách!`);
    if (awardedVoucher) {
      setTimeout(() => {
        showToast("Quà tặng: Tặng bạn voucher giảm 10% (Mã: FEEDBACK10) cho lần đầu viết feedback!", "voucher");
      }, 350);
    }
  }

  function handleWebsiteFeedbackSubmit(e) {
    e.preventDefault();
    if (els.feedbackFormAlert) els.feedbackFormAlert.hidden = true;

    const author = els.feedbackAuthor ? els.feedbackAuthor.value.trim() : "";
    const topic = els.feedbackTopic ? els.feedbackTopic.value : "Giao diện & Trải nghiệm";
    const comment = els.feedbackContent ? els.feedbackContent.value.trim() : "";
    const type =
      els.websiteFeedbackForm.querySelector('input[name="feedbackType"]:checked')?.value ||
      "Đề xuất cải tiến";

    if (author.length < 2 || comment.length < 10) {
      if (els.feedbackFormAlert) {
        els.feedbackFormAlert.textContent = "Vui lòng nhập tên (từ 2 ký tự) và nội dung góp ý tối thiểu 10 ký tự.";
        els.feedbackFormAlert.hidden = false;
      }
      return;
    }

    const statusMap = {
      "Trải nghiệm tốt": { status: "Đã ghi nhận", statusClass: "status-good" },
      "Đề xuất cải tiến": { status: "Đang xem xét", statusClass: "status-review" },
      "Cần khắc phục": { status: "Đang xử lý", statusClass: "status-review" }
    };
    const statusInfo = statusMap[type] || statusMap["Đề xuất cải tiến"];

    const newFeedback = {
      id: "fb-" + Date.now(),
      author,
      topic,
      type,
      status: statusInfo.status,
      statusClass: statusInfo.statusClass,
      comment,
      date: formatTodayDate(),
      helpful: 1
    };

    state.siteFeedback.unshift(newFeedback);
    saveStoredData(SITE_FEEDBACK_KEY, state.siteFeedback);

    els.websiteFeedbackForm.reset();
    state.feedbackTopicFilter = "all";
    if (els.feedbackTopicFilters) {
      els.feedbackTopicFilters.querySelectorAll(".filter-chip").forEach((c) => {
        c.classList.toggle("active", c.dataset.topicFilter === "all");
      });
    }

    renderWebsiteFeedback();

    const awardedVoucher = claimFirstFeedbackVoucher();
    showToast("Xin cảm ơn bạn đã gửi góp ý xây dựng Lê Gia Thư Quán!");
    if (awardedVoucher) {
      setTimeout(() => {
        showToast("Quà tặng: Tặng bạn voucher giảm 10% (Mã: FEEDBACK10) cho lần đầu viết feedback!", "voucher");
      }, 350);
    }
  }

  function bindCommunityEvents() {
    if (els.reviewStarPicker) {
      els.reviewStarPicker.addEventListener("click", (e) => {
        const btn = e.target.closest(".star-btn");
        if (!btn) return;
        state.selectedReviewStar = Number(btn.dataset.star) || 5;
        updateStarPickerVisual();
      });

      els.reviewStarPicker.addEventListener("mouseover", (e) => {
        const btn = e.target.closest(".star-btn");
        if (btn) updateStarPickerVisual(Number(btn.dataset.star));
      });

      els.reviewStarPicker.addEventListener("mouseleave", () => {
        updateStarPickerVisual(0);
      });
    }

    if (els.reviewStarFilters) {
      els.reviewStarFilters.addEventListener("click", (e) => {
        const chip = e.target.closest("[data-star-filter]");
        if (!chip) return;
        state.reviewStarFilter = chip.dataset.starFilter;
        els.reviewStarFilters.querySelectorAll(".filter-chip").forEach((c) => {
          c.classList.toggle("active", c === chip);
        });
        renderBookReviews();
      });
    }

    if (els.bookReviewsList) {
      els.bookReviewsList.addEventListener("click", (e) => {
        const refBtn = e.target.closest("[data-inspect-book]");
        if (refBtn) {
          openBookModal(refBtn.dataset.inspectBook);
        }
      });
    }

    if (els.bookReviewForm) {
      els.bookReviewForm.addEventListener("submit", handleBookReviewSubmit);
    }

    if (els.feedbackTopicFilters) {
      els.feedbackTopicFilters.addEventListener("click", (e) => {
        const chip = e.target.closest("[data-topic-filter]");
        if (!chip) return;
        state.feedbackTopicFilter = chip.dataset.topicFilter;
        els.feedbackTopicFilters.querySelectorAll(".filter-chip").forEach((c) => {
          c.classList.toggle("active", c === chip);
        });
        renderWebsiteFeedback();
      });
    }

    if (els.websiteFeedbackList) {
      els.websiteFeedbackList.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-helpful-id]");
        if (!btn) return;
        const fbId = btn.dataset.helpfulId;
        const fb = state.siteFeedback.find((item) => item.id === fbId);
        if (!fb) return;

        const idx = state.helpfulVotes.indexOf(fbId);
        if (idx === -1) {
          state.helpfulVotes.push(fbId);
          fb.helpful += 1;
        } else {
          state.helpfulVotes.splice(idx, 1);
          fb.helpful = Math.max(0, fb.helpful - 1);
        }

        saveStoredData(HELPFUL_VOTES_KEY, state.helpfulVotes);
        saveStoredData(SITE_FEEDBACK_KEY, state.siteFeedback);
        renderWebsiteFeedback();
      });
    }

    if (els.websiteFeedbackForm) {
      els.websiteFeedbackForm.addEventListener("submit", handleWebsiteFeedbackSubmit);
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
    populateReviewBookOptions();
    updateStarPickerVisual();
    renderSpecialSection();
    renderCatalog();
    renderCartUI();
    renderBookReviews();
    renderWebsiteFeedback();
    bindShowcaseImages();
    bindEvents();
    initPromoNotification();
  }

  init();
})();
