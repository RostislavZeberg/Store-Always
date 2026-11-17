// src\modal\SearchProductDetailed\SearchProductDetailed.tsx
"use client"
import { useState, FormEvent, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import gsap from 'gsap';
import { toggleBurger } from '@/store/slices/burgerSlice';
import { setFilters } from '@/store/slices/filterSlice';
import { applyFilters } from '@/store/slices/productsSlice';
import { RootState } from '@/store/store';
import { getColors } from '@/services/api';
import { useAppDispatch } from '@/store/hooks';
import styles from './SearchProductDetailed.module.scss';
import type { IColor } from '@/types/productsTypes';

export const SearchProductDetailed = () => {
  const dispatch = useAppDispatch();
  const isOpenSearchDetailed = useSelector((state: RootState) => state.burgerSlice.isOpenSearchDetailed);
  const [colors, setColors] = useState<IColor[]>([]);
  const [values, setValues] = useState({
    title: '',
    category: '',
    color: '',
    minPrice: '',
    maxPrice: '',
  });
  // Ref для анимируемого элемента
  const formRef = useRef<HTMLFormElement>(null);
  const isOpenRef = useRef(isOpenSearchDetailed);
  // Флаг для отслеживания первого рендера
  const isFirstRender = useRef(true);

  useEffect(() => {
    isOpenRef.current = isOpenSearchDetailed;
  }, [isOpenSearchDetailed]);

// Анимации
  useEffect(() => {
    // Пропускаем анимацию при первом рендере
    if (isFirstRender.current) {
      isFirstRender.current = false;
      // Сразу скрываем форму при первой загрузке
      gsap.set(formRef.current, { display: 'none', opacity: 0, y: -270 });
      return;
    }

    const ctx = gsap.context(() => {
      if (isOpenSearchDetailed) {
        // Анимация появления
        gsap.fromTo(formRef.current,
          {
            opacity: 0,
            y: -270
          },
          {
            opacity: 1,
            y: 16,
            duration: 1,
            delay: 0.1,
            onStart: () => {
              gsap.set(formRef.current, { display: 'flex' });
            }
          }
        );
      } else {
        // Анимация исчезновения
        gsap.to(formRef.current, {
          opacity: 0,
          y: -270,
          duration: 1,
          onComplete: () => {
            if (!isOpenRef.current) {
              gsap.set(formRef.current, { display: 'none' });
            }
          }
        });
      }
    }, formRef);

    return () => ctx.revert();
  }, [isOpenSearchDetailed]);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setValues({
      ...values,
      [name]: value
    });
  };

  const handleColorSelect = (selectedColor: string) => {
    setValues({
      ...values,
      color: values.color === selectedColor ? '' : selectedColor // Тогглим выбор
    });
  };

  useEffect(() => {
    const fetchColors = async () => {
      try {
        const colorsList = await getColors();
        setColors(colorsList);
      } catch (error) {
        console.error('Error fetching colors:', error);
      }
    };

    fetchColors();
  }, [dispatch]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const filters = {
      title: values.title,
      categories: values.category ? [values.category] : [],
      colors: values.color ? [values.color] : [],
      price: {
        min: values.minPrice ? Number(values.minPrice) : 0,
        max: values.maxPrice ? Number(values.maxPrice) : Infinity,
      }
    };

    dispatch(setFilters(filters));
    dispatch(applyFilters(filters));
  };

  const handleReset = () => {
    setValues({
      title: '',
      category: '',
      color: '',
      minPrice: '',
      maxPrice: '',
    });

    const resetFilters = {
      title: '',
      categories: [],
      colors: [],
      price: { min: 0, max: Infinity }
    };

    dispatch(setFilters(resetFilters));
    dispatch(applyFilters(resetFilters));
  };



  return (
    <form
      ref={formRef}
      className={styles['search-detailed']}
      onSubmit={handleSubmit}
      style={{ display: 'none', opacity: 0, transform: 'translateY(-270px)' }}
    >
      <h2 className={styles['search-detailed__title']}>Детальный поиск товара</h2>
      <button
        type="button"
        className={`btn-closed btn-reset ${styles['btn-closed--search-detailed']}`}
        onClick={() => dispatch(toggleBurger())}
        aria-label="Закрыть форму"
      ></button>

      <label htmlFor="search-field-title" className={styles['search-detailed__label']}>
        <span className={styles['search-detailed__title--label']}>Наименование:</span>
        <input
          id="search-field-title"
          name="title"
          type="text"
          value={values.title}
          onChange={handleChange}
          className={styles['search-detailed__input']}
          placeholder="Введите наименование товара"
        />
      </label>

      <label htmlFor="search-field-category" className={styles['search-detailed__label']}>
        <span className={styles['search-detailed__title--label']}>Категория:</span>
        <input
          id="search-field-category"
          name="category"
          type="text"
          value={values.category}
          onChange={handleChange}
          className={styles['search-detailed__input']}
          placeholder="Введите категорию товара"
        />
      </label>

      <div className={styles['search-detailed__label']}>
        <span className={styles['search-detailed__title--label']}>Цвет:</span>
        <div className={`${styles['search-detailed__colors']} color`}>
          {colors.map(color => (
            <button
              key={color.id}
              type="button"
              className={`${styles['color-box']} color__mark btn-reset ${values.color === color.title ? styles['selected'] : ''
                }`}
              style={{ backgroundColor: color.code }}
              onClick={() => handleColorSelect(color.title)}
              title={color.title}
              aria-label={`Выбрать цвет ${color.title}`}
            />
          ))}
        </div>
      </div>

      <div className={styles['search-detailed__price']}>
        <h3 className={styles['search-detailed__title--label']}>Цена товара</h3>
        <label htmlFor="price-min" className={styles['search-detailed__label']}>
          <span className={styles['search-detailed__title--label']}>Минимальная:</span>
          <input
            id="price-min"
            name="minPrice"
            type="number"
            min="0"
            value={values.minPrice}
            onChange={handleChange}
            className={styles['search-detailed__input--price']}
            placeholder="От"
          />
        </label>
        <label htmlFor="price-max" className={styles['search-detailed__label']}>
          <span className={styles['search-detailed__title--label']}>Максимальная:</span>
          <input
            id="price-max"
            name="maxPrice"
            type="number"
            min="0"
            value={values.maxPrice}
            onChange={handleChange}
            className={styles['search-detailed__input--price']}
            placeholder="До"
          />
        </label>
      </div>

      <div className={styles['search-detailed__btn']}>
        <button
          type="submit"
          className='btn btn-reset'
          aria-label="Найти товар"
          onClick={() => dispatch(toggleBurger())}
        >
          Поиск
        </button>
        <button
          type="button"
          className='btn btn-reset'
          onClick={handleReset}
          aria-label="Очистить форму"
        >
          Очистить
        </button>
      </div>
    </form>
  );
};