-- Database Initialization for Saqshy

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE cities (
    id SERIAL PRIMARY KEY,
    name_kk VARCHAR(255) NOT NULL,
    name_ru VARCHAR(255) NOT NULL,
    lat DECIMAL(10, 6) NOT NULL,
    lng DECIMAL(10, 6) NOT NULL
);

CREATE TABLE fraud_types (
    id SERIAL PRIMARY KEY,
    name_kk VARCHAR(255) NOT NULL,
    name_ru VARCHAR(255) NOT NULL,
    description_kk TEXT NOT NULL,
    description_ru TEXT NOT NULL
);

CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- 'PHONE', 'WEBSITE', 'OTHER'
    target_value VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    city_id INT REFERENCES cities(id) ON DELETE SET NULL,
    screenshot_url VARCHAR(1000),
    status VARCHAR(50) DEFAULT 'PENDING', -- 'REJECTED', 'PENDING', 'ACCEPTED'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE checks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    target_value VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(50) NOT NULL, -- 'SAFE', 'SUSPICIOUS', 'SCAM'
    report_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE news (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title_kk VARCHAR(255) NOT NULL,
    title_ru VARCHAR(255) NOT NULL,
    content_kk TEXT NOT NULL,
    content_ru TEXT NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'PHISHING', 'FAKE_CALLS', 'FAKE_SITES'
    author_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample Data (Cities)
INSERT INTO cities (name_kk, name_ru, lat, lng) VALUES
('Астана', 'Астана', 51.169392, 71.449074),
('Алматы', 'Алматы', 43.222015, 76.851248),
('Шымкент', 'Шымкент', 42.3417, 69.5901),
('Қарағанды', 'Караганда', 49.8019, 73.1021),
('Ақтөбе', 'Актобе', 50.2839, 57.1670),
('Тараз', 'Тараз', 42.9026, 71.3656),
('Павлодар', 'Павлодар', 52.3155, 76.9566),
('Өскемен', 'Усть-Каменогорск', 49.9451, 82.6095),
('Семей', 'Семей', 50.4111, 80.2275),
('Атырау', 'Атырау', 47.1166, 51.8833);

-- Sample Data (Fraud Types)
INSERT INTO fraud_types (name_kk, name_ru, description_kk, description_ru) VALUES
('Фишинг', 'Фишинг', 'Жеке деректерді ұрлауға бағытталған жалған хабарламалар немесе сайттар.', 'Поддельные сообщения или сайты, направленные на кражу личных данных.'),
('Жалған қоңыраулар', 'Фейковые звонки', 'Банк қызметкері немесе полиция атынан соғылатын алдау қоңыраулар.', 'Мошеннические звонки от имени сотрудников банка или полиции.'),
('Жалған сайттар', 'Фейковые сайты', 'Интернет-дүкен немесе инвестициялық платформа ретінде жасалған жалған сайттар.', 'Поддельные сайты, созданные как интернет-магазины или инвестиционные платформы.'),
('Қаржылық пирамида', 'Финансовая пирамида', 'Жоғары пайданы уәде ететін, бірақ шын мәнінде алдау болып табылатын схема.', 'Схема, обещающая высокую прибыль, но на деле являющаяся обманом.');

-- Some initial safety checks for testing
INSERT INTO checks (target_value, status, report_count) VALUES
('+77001234567', 'SCAM', 15),
('google.com', 'SAFE', 0),
('+77019998877', 'SUSPICIOUS', 2),
('kaspi-bank-bonus.kz', 'SCAM', 45);

-- Some dummy news
INSERT INTO news (title_kk, title_ru, content_kk, content_ru, category) VALUES
('Банк қызметкерлері атынан жаңа алаяқтық түрі', 'Новый вид мошенничества от имени сотрудников банка', 'Алаяқтар сізге қоңырау шалып, шоттағы күдікті операциялар туралы айтады. Толық ақпарат алу үшін кодты сұрайды.', 'Мошенники звонят вам и говорят о подозрительных операциях на счете. Просят назвать код для получения полной информации.', 'FAKE_CALLS'),
('Инвестициялық сайттардан сақ болыңыз', 'Осторожно с инвестиционными сайтами', 'Интернетте тез байып кетуге уәде беретін көптеген жалған сайттар пайда болды.', 'В интернете появилось множество поддельных сайтов, обещающих быстрое обогащение.', 'FAKE_SITES');

-- Dummy Admin User (password is 'admin123' bcrypt hashed)
-- password_hash = $2a$10$wT/t.5x.e/3J.cXXW2sHjuxs2b/uO12S62oYkZkH26s8o.C3f17E2
INSERT INTO users (id, email, password_hash, name, role) VALUES
('00000000-0000-0000-0000-000000000000', 'admin@saqshy.kz', '$2a$10$wT/t.5x.e/3J.cXXW2sHjuxs2b/uO12S62oYkZkH26s8o.C3f17E2', 'Admin Adminov', 'ADMIN');
