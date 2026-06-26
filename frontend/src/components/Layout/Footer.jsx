// src/components/Layout/Footer.jsx
import React from 'react';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="container">
                <div>
                    <h4>Habza Coffee</h4>
                    <p>Аутентичная кавказская кухня<br />в самом сердце города</p>
                </div>
                <div>
                    <h4>Контакты</h4>
                    <p>📞 +7 (928) 691-99-72</p>
                    <p>📍 ул. Gagarina, 1/14, Baksan</p>
                    <p>✉️ baksan07@habza-coffee.ru</p>
                </div>
                <div>
                    <h4>Часы работы</h4>
                    <p>Пн-Чт: 11:00 – 23:00</p>
                    <p>Пт-Сб: 11:00 – 02:00</p>
                    <p>Вс: 12:00 – 22:00</p>
                </div>
                <div className="footer-bottom">
                    <p>© 2026 Habza Coffee. Все права защищены.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;