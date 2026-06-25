<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST");
header("Content-Type: application/json");

// DATABASE CONFIGURATION (Silakan sesuaikan dengan database Hostinger Anda)
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'lhd_dashboard_db');

// Connect to MySQL
$conn = new mysqli(DB_HOST, DB_USER, DB_PASS);
if ($conn->connect_error) {
    echo json_encode(["status" => "error", "message" => "Database Connection Failed: " . $conn->connect_error]);
    exit;
}

// Create database if not exists
$conn->query("CREATE DATABASE IF NOT EXISTS " . DB_NAME);
$conn->select_db(DB_NAME);

// Ensure tables exist
$tables = [
    "scm" => "CREATE TABLE IF NOT EXISTS scm (
        id BIGINT PRIMARY KEY,
        nomor VARCHAR(100),
        nama TEXT,
        vendor VARCHAR(200),
        nilai BIGINT,
        mulai VARCHAR(50),
        selesai VARCHAR(50),
        progres INT,
        status VARCHAR(50),
        fungsi VARCHAR(50)
    )",
    "mom" => "CREATE TABLE IF NOT EXISTS mom (
        id BIGINT PRIMARY KEY,
        fungsi VARCHAR(50),
        isu TEXT,
        tindak_lanjut TEXT,
        status VARCHAR(50),
        statusColor VARCHAR(100),
        feedback TEXT
    )",
    "calendar_events" => "CREATE TABLE IF NOT EXISTS calendar_events (
        id BIGINT PRIMARY KEY,
        title VARCHAR(255),
        description TEXT,
        category VARCHAR(50),
        date VARCHAR(50)
    )",
    "hc_mutations" => "CREATE TABLE IF NOT EXISTS hc_mutations (
        id BIGINT PRIMARY KEY,
        bulan VARCHAR(50),
        nama VARCHAR(200),
        jenis VARCHAR(50),
        fungsi VARCHAR(50),
        keterangan TEXT
    )",
    "hc_tad" => "CREATE TABLE IF NOT EXISTS hc_tad (
        id BIGINT PRIMARY KEY,
        nama VARCHAR(200),
        peran VARCHAR(100),
        vendor VARCHAR(200),
        status VARCHAR(50)
    )",
    "hc_retired" => "CREATE TABLE IF NOT EXISTS hc_retired (
        id BIGINT PRIMARY KEY,
        nama VARCHAR(200),
        jabatan VARCHAR(100),
        tahun INT,
        tanggal VARCHAR(50),
        keterangan TEXT
    )",
    "alat_berat" => "CREATE TABLE IF NOT EXISTS alat_berat (
        id BIGINT PRIMARY KEY,
        nopol VARCHAR(50),
        tahun VARCHAR(50),
        jenis VARCHAR(100),
        alokasi VARCHAR(100),
        merk VARCHAR(100),
        model VARCHAR(100),
        stnk VARCHAR(50),
        pajak VARCHAR(50),
        kir VARCHAR(50),
        status VARCHAR(50),
        kondisi VARCHAR(50)
    )",
    "perbaikan" => "CREATE TABLE IF NOT EXISTS perbaikan (
        id BIGINT PRIMARY KEY,
        lokasi VARCHAR(200),
        pekerjaan TEXT,
        estimasi BIGINT,
        realisasi BIGINT,
        status VARCHAR(50),
        keterangan TEXT
    )",
    "lembur_tad" => "CREATE TABLE IF NOT EXISTS lembur_tad (
        id BIGINT PRIMARY KEY,
        nopok VARCHAR(100),
        nama VARCHAR(200),
        jabatan VARCHAR(100),
        fungsi VARCHAR(100),
        upah BIGINT,
        jamLembur FLOAT,
        lemburVal BIGINT,
        periode VARCHAR(50)
    )",
    "budget_details" => "CREATE TABLE IF NOT EXISTS budget_details (
        id BIGINT PRIMARY KEY,
        fundCent VARCHAR(100),
        name VARCHAR(200),
        commitItem VARCHAR(100),
        text TEXT,
        budget BIGINT,
        consumed BIGINT,
        actual BIGINT,
        available BIGINT,
        kategori VARCHAR(50) DEFAULT 'ABO'
    )",
    "stok" => "CREATE TABLE IF NOT EXISTS stok (
        id BIGINT PRIMARY KEY,
        nama VARCHAR(200),
        fungsi VARCHAR(50),
        masuk VARCHAR(50),
        keluar VARCHAR(50),
        saldo VARCHAR(50),
        status VARCHAR(50)
    )",
    "arsip" => "CREATE TABLE IF NOT EXISTS arsip (
        id BIGINT PRIMARY KEY,
        nama VARCHAR(200),
        kategori VARCHAR(100),
        fungsi VARCHAR(50),
        tanggal VARCHAR(50),
        keterangan TEXT,
        ukuran VARCHAR(50)
    )",
    "assets" => "CREATE TABLE IF NOT EXISTS assets (
        id BIGINT PRIMARY KEY,
        nama VARCHAR(200),
        kategori VARCHAR(100),
        brand VARCHAR(150),
        serial VARCHAR(100),
        status VARCHAR(50),
        lokasi VARCHAR(150)
    )",
    "upload_archive" => "CREATE TABLE IF NOT EXISTS upload_archive (
        id BIGINT PRIMARY KEY,
        filename VARCHAR(255),
        fileSize VARCHAR(50),
        type VARCHAR(150),
        timestamp VARCHAR(100),
        rowCount INT,
        uploadedBy VARCHAR(150)
    )",
    "users" => "CREATE TABLE IF NOT EXISTS users (
        username VARCHAR(150) PRIMARY KEY,
        password VARCHAR(100),
        role VARCHAR(50),
        fullName VARCHAR(200),
        initials VARCHAR(10)
    )",
    "karyawan" => "CREATE TABLE IF NOT EXISTS karyawan (
        id BIGINT PRIMARY KEY,
        npk VARCHAR(100),
        nama VARCHAR(200),
        gender VARCHAR(10),
        jabatan VARCHAR(150),
        fungsi VARCHAR(50),
        pendidikan VARCHAR(20),
        tgl_lahir VARCHAR(50),
        status VARCHAR(50),
        tgl_masuk VARCHAR(50)
    )"
];

foreach ($tables as $name => $sql) {
    if (!$conn->query($sql)) {
        echo json_encode(["status" => "error", "message" => "Failed to create table $name: " . $conn->error]);
        exit;
    }
}

// Ensure feedback column exists in case mom table was created prior to this update
$colCheck = $conn->query("SHOW COLUMNS FROM mom LIKE 'feedback'");
if ($colCheck && $colCheck->num_rows === 0) {
    $conn->query("ALTER TABLE mom ADD COLUMN feedback TEXT");
}

// Ensure kategori column exists in case budget_details table was created prior to this update
$colCheckBudget = $conn->query("SHOW COLUMNS FROM budget_details LIKE 'kategori'");
if ($colCheckBudget && $colCheckBudget->num_rows === 0) {
    $conn->query("ALTER TABLE budget_details ADD COLUMN kategori VARCHAR(50) DEFAULT 'ABO'");
}

// Check request type
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Read and return all data
    $response = [];
    foreach (array_keys($tables) as $key) {
        $response[$key] = [];
        $result = $conn->query("SELECT * FROM $key");
        if ($result) {
            while ($row = $result->fetch_assoc()) {
                // Cast numeric fields back to integer/float
                foreach ($row as $colName => &$val) {
                    if (is_numeric($val)) {
                        if (strpos($val, '.') !== false) {
                            $val = floatval($val);
                        } else {
                            $val = intval($val);
                        }
                    }
                }
                $response[$key][] = $row;
            }
        }
    }
    echo json_encode($response);
    exit;
}

if ($method === 'POST') {
    // Write data to database
    $rawInput = file_get_contents('php://input');
    $input = json_decode($rawInput, true);
    
    if (!$input || !isset($input['key']) || !isset($input['data'])) {
        echo json_encode(["status" => "error", "message" => "Invalid POST structure"]);
        exit;
    }
    
    $key = $input['key'];
    $data = $input['data'];
    
    if (!array_key_exists($key, $tables)) {
        echo json_encode(["status" => "error", "message" => "Invalid table key: $key"]);
        exit;
    }
    
    // Clear old data for this key
    $conn->query("DELETE FROM $key");
    
    // Insert new data
    if (!empty($data)) {
        $firstItem = $data[0];
        $fields = array_keys($firstItem);
        
        $placeholders = implode(', ', array_fill(0, count($fields), '?'));
        $columns = implode(', ', $fields);
        
        $sql = "INSERT INTO $key ($columns) VALUES ($placeholders)";
        $stmt = $conn->prepare($sql);
        
        if (!$stmt) {
            echo json_encode(["status" => "error", "message" => "Prepare failed: " . $conn->error]);
            exit;
        }
        
        foreach ($data as $item) {
            $types = "";
            $values = [];
            foreach ($fields as $field) {
                $val = isset($item[$field]) ? $item[$field] : null;
                $values[] = $val;
                if (is_integer($val)) {
                    $types .= "i";
                } elseif (is_double($val)) {
                    $types .= "d";
                } else {
                    $types .= "s";
                }
            }
            
            $stmt->bind_param($types, ...$values);
            if (!$stmt->execute()) {
                echo json_encode(["status" => "error", "message" => "Execute failed: " . $stmt->error]);
                exit;
            }
        }
        $stmt->close();
    }
    
    echo json_encode(["status" => "success", "message" => "Data saved to MySQL table: $key"]);
    exit;
}
