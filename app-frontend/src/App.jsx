import { useCallback, useEffect, useMemo, useState } from "react";
import { courseApi } from "./api.js";

const EMPTY_COURSE = {
  code: "",
  name: "",
  description: "",
  thumbnailUrl: "",
  instructorName: "",
  durationHours: "",
  totalSessions: "",
  status: "VISIBLE"
};

function CourseForm({ course, saving, onClose, onSubmit }) {
  const [form, setForm] = useState(() => ({
    ...EMPTY_COURSE,
    ...course,
    durationHours: course?.durationHours ?? "",
    totalSessions: course?.totalSessions ?? ""
  }));

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function submit(event) {
    event.preventDefault();
    onSubmit({
      ...form,
      durationHours: Number(form.durationHours),
      totalSessions: Number(form.totalSessions)
    });
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !saving) onClose();
    }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">{course ? "CẬP NHẬT THÔNG TIN" : "TẠO KHÓA HỌC MỚI"}</p>
            <h2 id="form-title">{course ? "Chỉnh sửa khóa học" : "Thêm khóa học"}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} disabled={saving} aria-label="Đóng">
            ×
          </button>
        </div>
        <form className="course-form" onSubmit={submit}>
          <label>
            Mã khóa học
            <input name="code" value={form.code} onChange={updateField} required maxLength="50" placeholder="VD: REACT-101" />
          </label>
          <label>
            Tên khóa học
            <input name="name" value={form.name} onChange={updateField} required maxLength="255" placeholder="Nhập tên khóa học" />
          </label>
          <label className="full-width">
            Mô tả
            <textarea name="description" value={form.description} onChange={updateField} required rows="3" placeholder="Giới thiệu nội dung khóa học" />
          </label>
          <label className="full-width">
            Đường dẫn ảnh đại diện
            <input name="thumbnailUrl" type="url" value={form.thumbnailUrl} onChange={updateField} required placeholder="https://example.com/course.jpg" />
          </label>
          <label>
            Giảng viên
            <input name="instructorName" value={form.instructorName} onChange={updateField} required maxLength="150" placeholder="Tên giảng viên" />
          </label>
          <label>
            Trạng thái
            <select name="status" value={form.status} onChange={updateField}>
              <option value="VISIBLE">Đang hiển thị</option>
              <option value="HIDDEN">Đang ẩn</option>
            </select>
          </label>
          <label>
            Số giờ học
            <input name="durationHours" type="number" min="0" step="0.5" value={form.durationHours} onChange={updateField} required />
          </label>
          <label>
            Tổng số buổi học
            <input name="totalSessions" type="number" min="0" step="1" value={form.totalSessions} onChange={updateField} required />
          </label>
          <div className="form-actions full-width">
            <button className="button button-secondary" type="button" onClick={onClose} disabled={saving}>Hủy</button>
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? "Đang lưu..." : course ? "Lưu thay đổi" : "Tạo khóa học"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function CourseCard({ course, onEdit, onDelete }) {
  return (
    <article className="course-card">
      <div className="course-image">
        <img src={course.thumbnailUrl} alt="" loading="lazy" />
        <span className={`status-badge ${course.status === "VISIBLE" ? "status-visible" : "status-hidden"}`}>
          <span className="status-dot" />
          {course.status === "VISIBLE" ? "Đang hiển thị" : "Đang ẩn"}
        </span>
      </div>
      <div className="course-content">
        <div className="course-code">{course.code}</div>
        <h3>{course.name}</h3>
        <p className="course-description">{course.description}</p>
        <div className="course-meta">
          <span><span className="meta-icon">◷</span>{course.durationHours} giờ</span>
          <span><span className="meta-icon">▤</span>{course.totalSessions} buổi</span>
        </div>
        <div className="instructor">
          <span className="avatar">{(course.instructorName || "?").charAt(0).toUpperCase()}</span>
          <span>{course.instructorName}</span>
        </div>
        <div className="card-actions">
          <button className="button button-secondary" onClick={() => onEdit(course)}>Chỉnh sửa</button>
          <button className="button button-delete" onClick={() => onDelete(course)}>Xóa</button>
        </div>
      </div>
    </article>
  );
}

export default function App() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [editingCourse, setEditingCourse] = useState(null);
  const [formOpen, setFormOpen] = useState(false);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await courseApi.list();
      setCourses(Array.isArray(result) ? result : []);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const visibleCourses = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("vi");
    return courses.filter((course) => {
      const matchesStatus = statusFilter === "ALL" || course.status === statusFilter;
      const matchesSearch = !query || [course.name, course.code, course.instructorName]
        .some((value) => value?.toLocaleLowerCase("vi").includes(query));
      return matchesStatus && matchesSearch;
    });
  }, [courses, search, statusFilter]);

  async function saveCourse(courseData) {
    setSaving(true);
    setError("");
    try {
      if (editingCourse) {
        await courseApi.update(editingCourse.id, courseData);
        setNotice("Đã cập nhật khóa học.");
      } else {
        await courseApi.create(courseData);
        setNotice("Đã thêm khóa học mới.");
      }
      setFormOpen(false);
      setEditingCourse(null);
      await loadCourses();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteCourse(course) {
    if (!window.confirm(`Bạn có chắc muốn xóa khóa học "${course.name}"?`)) return;
    setError("");
    setNotice("");
    try {
      await courseApi.remove(course.id);
      setCourses((current) => current.filter((item) => item.id !== course.id));
      setNotice("Đã xóa khóa học.");
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  function openCreateForm() {
    setEditingCourse(null);
    setFormOpen(true);
    setError("");
    setNotice("");
  }

  function openEditForm(course) {
    setEditingCourse(course);
    setFormOpen(true);
    setError("");
    setNotice("");
  }

  const visibleCount = courses.filter((course) => course.status === "VISIBLE").length;

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Trang quản lý khóa học">
          <span className="brand-mark">L</span>
          <span>Learning<span className="brand-light">Space</span></span>
        </a>
        <span className="topbar-label">TRANG QUẢN TRỊ</span>
      </header>

      <section className="page-content">
        <div className="page-heading">
          <div>
            <p className="eyebrow">TỔNG QUAN ĐÀO TẠO</p>
            <h1>Quản lý khóa học</h1>
            <p className="page-subtitle">Tạo, cập nhật và quản lý các khóa học của bạn.</p>
          </div>
          <button className="button button-primary add-button" onClick={openCreateForm}>
            <span className="plus">+</span> Thêm khóa học
          </button>
        </div>

        <section className="summary-grid" aria-label="Thống kê khóa học">
          <div className="summary-card">
            <span className="summary-icon icon-blue">▤</span>
            <div><span className="summary-label">Tổng khóa học</span><strong>{courses.length}</strong></div>
          </div>
          <div className="summary-card">
            <span className="summary-icon icon-green">◉</span>
            <div><span className="summary-label">Đang hiển thị</span><strong>{visibleCount}</strong></div>
          </div>
          <div className="summary-card">
            <span className="summary-icon icon-purple">◷</span>
            <div><span className="summary-label">Đang ẩn</span><strong>{courses.length - visibleCount}</strong></div>
          </div>
        </section>

        <section className="catalog">
          <div className="catalog-heading">
            <div>
              <h2>Danh sách khóa học</h2>
              <p>{visibleCourses.length} khóa học</p>
            </div>
            <div className="filters">
              <label className="search-box">
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  placeholder="Tìm khóa học..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  aria-label="Tìm theo tên, mã khóa học hoặc giảng viên"
                />
              </label>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Lọc trạng thái">
                <option value="ALL">Tất cả trạng thái</option>
                <option value="VISIBLE">Đang hiển thị</option>
                <option value="HIDDEN">Đang ẩn</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <span>{error}</span>
              <button onClick={() => setError("")} aria-label="Đóng thông báo">×</button>
            </div>
          )}
          {notice && (
            <div className="alert alert-success" role="status">
              <span>{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Đóng thông báo">×</button>
            </div>
          )}

          {loading ? (
            <div className="empty-state"><span className="spinner" />Đang tải danh sách khóa học...</div>
          ) : visibleCourses.length ? (
            <div className="course-grid">
              {visibleCourses.map((course) => (
                <CourseCard key={course.id} course={course} onEdit={openEditForm} onDelete={deleteCourse} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">▤</span>
              <h3>{search || statusFilter !== "ALL" ? "Không tìm thấy khóa học" : "Chưa có khóa học nào"}</h3>
              <p>{search || statusFilter !== "ALL" ? "Thử thay đổi từ khóa hoặc bộ lọc." : "Bắt đầu bằng cách tạo khóa học đầu tiên của bạn."}</p>
              {!search && statusFilter === "ALL" && (
                <button className="button button-primary" onClick={openCreateForm}>Thêm khóa học</button>
              )}
            </div>
          )}
        </section>
      </section>

      {formOpen && (
        <CourseForm
          key={editingCourse?.id ?? "new-course"}
          course={editingCourse}
          saving={saving}
          onClose={() => {
            setFormOpen(false);
            setEditingCourse(null);
          }}
          onSubmit={saveCourse}
        />
      )}
    </main>
  );
}
