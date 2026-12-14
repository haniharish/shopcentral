package com.shopcentral.product.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class ProductSpecificationEmbeddable {

    @Column(name = "spec_label", nullable = false, length = 100)
    private String label;

    @Column(name = "spec_value", nullable = false, length = 255)
    private String value;

    public ProductSpecificationEmbeddable() {
    }

    public ProductSpecificationEmbeddable(String label, String value) {
        this.label = label;
        this.value = value;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public String getValue() {
        return value;
    }

    public void setValue(String value) {
        this.value = value;
    }
}
