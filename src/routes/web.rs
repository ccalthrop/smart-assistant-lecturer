use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::{
    assignment_status, assignments, auth, billing, classroom_status, dosen, grade_exports, mahasiswa, social,
    submission_validations, welcome,
};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.get("/en", welcome::show_en);
    route.get("/syarat-ketentuan", welcome::terms);
    route.get("/en/terms", welcome::terms_en);
    route.get("/kebijakan-privasi", welcome::privacy);
    route.get("/en/privacy", welcome::privacy_en);
    route.get("/checkout", welcome::checkout);
    route.get("/en/checkout", welcome::checkout_en);

    route.get("/mahasiswa", mahasiswa::index);
    route.post("/mahasiswa", mahasiswa::store);
    route.get("/mahasiswa/hasil/{submission}", mahasiswa::show);
    route.get("/en/student", mahasiswa::index_en);
    route.get("/en/student/results/{submission}", mahasiswa::show_en);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/masuk", auth::show_login);
        route.post("/masuk", auth::login);
        route.get("/daftar", auth::show_register);
        route.post("/daftar", auth::register);
        route.get("/en/login", auth::show_login_en);
        route.get("/en/register", auth::show_register_en);
        route.get("/auth/{provider}/redirect", social::redirect);
        route.get("/auth/{provider}/callback", social::callback);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/keluar", auth::logout);
        route.get("/dosen", dosen::index);
        route.get("/dosen/kuota", billing::show);
        route.get("/dosen/ekspor", grade_exports::show);
        route.get("/dosen/buat-tugas", assignments::create);
        route.post("/dosen/buat-tugas", assignments::store);
        route.post("/dosen/tugas/{assignment}/status", assignment_status::store);
        route.post("/dosen/kelas/{classroom}/arsip", classroom_status::store);
        route.get("/dosen/validasi/{submission}", submission_validations::show);
        route.post("/dosen/validasi/{submission}", submission_validations::store);
    });

    route.fallback(async || laravel::abort(404));
}
