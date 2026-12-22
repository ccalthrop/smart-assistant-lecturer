use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::{auth, dosen, mahasiswa, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.get("/en", welcome::show_en);
    route.get("/syarat-ketentuan", welcome::terms);
    route.get("/checkout", welcome::checkout);

    route.get("/mahasiswa", mahasiswa::index);
    route.post("/mahasiswa", mahasiswa::store);
    route.get("/mahasiswa/hasil/{id}", mahasiswa::result);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/masuk", auth::show_login);
        route.post("/masuk", auth::login);
        route.get("/daftar", auth::show_register);
        route.post("/daftar", auth::register);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/keluar", auth::logout);
        route.get("/dosen", dosen::index);
        route.get("/dosen/ekspor", dosen::export_csv);
        route.get("/dosen/buat-tugas", dosen::create_assignment);
        route.post("/dosen/buat-tugas", dosen::store_assignment);
        route.post("/dosen/tugas/{id}/status", dosen::toggle_assignment);
        route.get("/dosen/validasi/{id}", dosen::show_validation);
        route.post("/dosen/validasi/{id}", dosen::store_validation);
    });

    route.fallback(async || laravel::abort(404));
}
