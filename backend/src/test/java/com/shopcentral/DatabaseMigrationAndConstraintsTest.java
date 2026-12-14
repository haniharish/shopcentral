package com.shopcentral;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("test")
class DatabaseMigrationAndConstraintsTest {

    @Autowired
    private Flyway flyway;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void allFiveFlywayMigrationsAppliedCleanly() {
        assertThat(flyway.info().applied()).hasSizeGreaterThanOrEqualTo(5);
        assertThat(flyway.info().pending()).isEmpty();
    }

    @Test
    void databaseCheckConstraintsEnforceNonNegativePricesAndStock() {
        jdbcTemplate.update(
                "INSERT INTO categories (name, slug, description, active, featured, created_at, updated_at) " +
                        "VALUES ('Constraint Cat', 'constraint-cat', 'Test category', TRUE, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)"
        );
        Long catId = jdbcTemplate.queryForObject("SELECT id FROM categories WHERE slug = 'constraint-cat'", Long.class);

        try {
            assertThatThrownBy(() -> jdbcTemplate.update(
                    "INSERT INTO products (category_id, name, slug, sku, short_description, description, price, status, featured, created_at, updated_at) " +
                            "VALUES (?, 'Bad Price Item', 'bad-price-item', 'SC-CHK-001', 'Short', 'Long description text', -5.00, 'ACTIVE', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)",
                    catId
            )).isInstanceOf(DataIntegrityViolationException.class);

            jdbcTemplate.update(
                    "INSERT INTO products (category_id, name, slug, sku, short_description, description, price, status, featured, created_at, updated_at) " +
                            "VALUES (?, 'Valid Item', 'valid-item', 'SC-CHK-002', 'Short', 'Long description text', 50.00, 'ACTIVE', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)",
                    catId
            );
            Long prodId = jdbcTemplate.queryForObject("SELECT id FROM products WHERE sku = 'SC-CHK-002'", Long.class);

            assertThatThrownBy(() -> jdbcTemplate.update(
                    "INSERT INTO inventory (product_id, available_quantity, low_stock_threshold, version, updated_at) " +
                            "VALUES (?, -1, 5, 0, CURRENT_TIMESTAMP)",
                    prodId
            )).isInstanceOf(DataIntegrityViolationException.class);
        } finally {
            jdbcTemplate.update("DELETE FROM products WHERE category_id = ?", catId);
            jdbcTemplate.update("DELETE FROM categories WHERE id = ?", catId);
        }
    }
}
