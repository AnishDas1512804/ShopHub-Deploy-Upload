package com.inventory_service.Inventory_service.exception;

public class InventoryAlreadyExistsException extends RuntimeException{

    public InventoryAlreadyExistsException(String message) {
        super(message);
    }
}
