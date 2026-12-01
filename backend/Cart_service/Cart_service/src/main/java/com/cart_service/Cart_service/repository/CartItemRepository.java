package com.cart_service.Cart_service.repository;



import com.cart_service.Cart_service.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    List<CartItem> findByCartCartId(Long cartId);

    Optional<CartItem> findByCartCartIdAndProductId(Long cartId, Long productId);

    @Transactional
    void deleteByCartCartId(Long cartId);
}
