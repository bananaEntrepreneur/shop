import { useRef } from 'react';
import { Icon } from './Icon';

const offers = ['10% discount on first order', 'New arrivals', 'Free shipping from 10$'];

export function Carousel() {
    const track = useRef<HTMLUListElement>(null);

    function scroll(direction: number) {
        const list = track.current;
        if (!list) return;
        const [first, second] = list.querySelectorAll('li');
        const step = second.offsetLeft - first.offsetLeft;
        list.scrollBy({ left: direction * step, behavior: 'smooth' });
    }

    return (
        <section className="carousel" id="promo">
            <h2>Special offers</h2>
            <div className="carousel-wrapper">
                <button className="carousel-btn carousel-btn--prev" aria-label="Previous slide" onClick={() => scroll(-1)}>
                    <Icon name="arrowLeft" />
                </button>
                <ul className="carousel-track" ref={track}>
                    {offers.map(offer => (
                        <li className="carousel-slide" key={offer}>
                            <img src="https://placehold.co/600x300" alt="" />
                            <p>{offer}</p>
                        </li>
                    ))}
                </ul>
                <button className="carousel-btn carousel-btn--next" aria-label="Next slide" onClick={() => scroll(1)}>
                    <Icon name="arrowRight" />
                </button>
            </div>
        </section>
    );
}
