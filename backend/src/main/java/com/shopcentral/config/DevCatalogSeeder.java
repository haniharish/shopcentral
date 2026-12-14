package com.shopcentral.config;

import com.shopcentral.category.entity.CategoryEntity;
import com.shopcentral.category.repository.CategoryRepository;
import com.shopcentral.common.enums.ProductStatus;
import com.shopcentral.inventory.entity.InventoryEntity;
import com.shopcentral.product.entity.ProductEntity;
import com.shopcentral.product.entity.ProductSpecificationEmbeddable;
import com.shopcentral.product.repository.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Idempotent development-only catalog seeder (active only under the 'dev' profile when app.seed.enabled=true).
 * Populates the 6 ShopCentral departments and 12 curated products aligned with frontend/public/images/* assets.
 */
@Component
@Profile("dev")
@Order(2)
public class DevCatalogSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DevCatalogSeeder.class);

    private final AppProperties appProperties;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public DevCatalogSeeder(
            AppProperties appProperties,
            CategoryRepository categoryRepository,
            ProductRepository productRepository
    ) {
        this.appProperties = appProperties;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!appProperties.getSeed().isEnabled()) {
            return;
        }

        if (categoryRepository.count() > 0 || productRepository.count() > 0) {
            log.debug("Catalog already contains records; skipping dev seed.");
            return;
        }

        List<CategoryEntity> categories = List.of(
                buildCategory("Fashion", "fashion",
                        "Tailored outerwear, heavyweight linen, and enduring wardrobe staples.",
                        "/images/cat-fashion.jpg", true),
                buildCategory("Electronics", "electronics",
                        "Tactile reference audio and quiet architectural desk hardware.",
                        "/images/cat-electronics.jpg", true),
                buildCategory("Home & Living", "home-living",
                        "Hand-thrown stoneware, Belgian flax textiles, and objects of calm.",
                        "/images/cat-home.jpg", true),
                buildCategory("Beauty", "beauty",
                        "Cold-pressed botanical formulations in protective apothecary glass.",
                        "/images/cat-beauty.jpg", true),
                buildCategory("Accessories", "accessories",
                        "Vegetable-tanned bridle leather goods and mechanical timepieces.",
                        "/images/cat-accessories.jpg", true),
                buildCategory("Lifestyle", "lifestyle",
                        "Waxed canvas carry goods, solid brass instruments, and paper craft.",
                        "/images/cat-lifestyle.jpg", true)
        );
        Map<String, CategoryEntity> categoryBySlug = categoryRepository.saveAll(categories).stream()
                .collect(Collectors.toMap(CategoryEntity::getSlug, c -> c));

        List<ProductEntity> products = List.of(
                buildProduct(categoryBySlug.get("fashion"),
                        "Atelier Double-Faced Wool Overcoat",
                        "atelier-double-faced-wool-overcoat",
                        "SC-FSH-101",
                        "Unlined Italian double-faced merino wool coat in warm oatmeal.",
                        "Cut for an effortless drape from 620gsm Italian double-faced virgin merino wool. Hand-finished seams allow the coat to move smoothly over tailored layers without bulk, anchored by horn buttons and deep welt pockets.",
                        new BigDecimal("340.00"), new BigDecimal("410.00"), 14, true,
                        "100% Virgin Merino · Biella, Italy",
                        List.of("/images/prod-merino-coat.jpg", "/images/cat-fashion.jpg"),
                        List.of(
                                spec("Fabric Weight", "620 gsm Double-Faced Merino"),
                                spec("Fit", "Relaxed Tailored Silhouette"),
                                spec("Closure", "Natural Horn Buttons"),
                                spec("Care", "Specialist Dry Clean Only")
                        )),
                buildProduct(categoryBySlug.get("fashion"),
                        "Loom Linen Field Overshirt",
                        "loom-linen-field-overshirt",
                        "SC-FSH-102",
                        "Heavyweight sage-olive Belgian linen overshirt with corozo buttons.",
                        "Woven from long-staple Belgian flax and garment-washed for immediate softness. Designed to bridge shirt and light jacket across three seasons with twin chest utility pockets and felled interior seams.",
                        new BigDecimal("135.00"), null, 22, false,
                        "100% Belgian Flax Linen",
                        List.of("/images/prod-linen-overshirt.jpg", "/images/cat-fashion.jpg"),
                        List.of(
                                spec("Fabric Weight", "295 gsm Enzyme-Washed Linen"),
                                spec("Hardware", "Mottled Corozo Nut Buttons"),
                                spec("Pockets", "Twin Chest + Side Seam Entry"),
                                spec("Care", "Cold Gentle Wash, Line Dry")
                        )),
                buildProduct(categoryBySlug.get("electronics"),
                        "Aether Reference Wireless Headphones",
                        "aether-reference-wireless-headphones",
                        "SC-ELC-103",
                        "Anodized aluminum over-ear headphones with memory-foam cognac leather.",
                        "Engineered with 42mm beryllium-coated dynamic drivers for neutral, studio-accurate sound reproduction. Bead-blasted aluminum yokes pair with replaceable lambskin ear cushions and 42-hour USB-C battery endurance.",
                        new BigDecimal("295.00"), new BigDecimal("345.00"), 9, true,
                        "Anodized Aluminum & Lambskin",
                        List.of("/images/prod-studio-headphones.jpg", "/images/cat-electronics.jpg"),
                        List.of(
                                spec("Drivers", "42mm Custom Dynamic"),
                                spec("Battery Life", "Up to 42 Hours (ANC On)"),
                                spec("Connectivity", "Bluetooth 5.3 + USB-C Lossless"),
                                spec("Weight", "285 g")
                        )),
                buildProduct(categoryBySlug.get("electronics"),
                        "Monolith Compact Acoustic Speaker",
                        "monolith-compact-acoustic-speaker",
                        "SC-ELC-104",
                        "Brushed aluminum desk speaker with woven linen grille and brass dial.",
                        "A calm, room-filling tabletop audio instrument tuned for vocal clarity and warm low-end presence. Features a weighted solid brass rotary volume dial and zero-distraction status indicator.",
                        new BigDecimal("210.00"), null, 6, true,
                        "CNC Aluminum & Acoustic Linen",
                        List.of("/images/prod-desk-speaker.jpg", "/images/cat-electronics.jpg"),
                        List.of(
                                spec("Amplification", "45W Class-D Bi-Amped"),
                                spec("Inputs", "Bluetooth 5.3, 3.5mm Aux, USB-C"),
                                spec("Dimensions", "210 x 125 x 110 mm"),
                                spec("Control", "Stepped Solid Brass Dial")
                        )),
                buildProduct(categoryBySlug.get("home-living"),
                        "Kyoto Matte Stoneware Carafe",
                        "kyoto-matte-stoneware-carafe",
                        "SC-HOM-105",
                        "Wheel-thrown cream ceramic water carafe paired with nesting tumbler.",
                        "Individually thrown from iron-rich stoneware clay and finished in a satin-matte mineral glaze inside and raw tactile bisque along the foot. Designed for bedside water or dining table service.",
                        new BigDecimal("78.00"), null, 18, false,
                        "High-Fired Stoneware · Mino, Japan",
                        List.of("/images/prod-stoneware-pitcher.jpg", "/images/cat-home.jpg"),
                        List.of(
                                spec("Capacity", "850 ml Carafe / 220 ml Tumbler"),
                                spec("Glaze", "Lead-Free Mineral Satin Matte"),
                                spec("Care", "Dishwasher Safe (Top Rack)"),
                                spec("Set Includes", "1 Carafe + 1 Nesting Cup")
                        )),
                buildProduct(categoryBySlug.get("home-living"),
                        "Belgian Heavyweight Flax Throw",
                        "belgian-heavyweight-flax-throw",
                        "SC-HOM-106",
                        "Terracotta and natural oatmeal herringbone-weave linen throw.",
                        "Loomed in a generous architectural herringbone weave that softens with every wash. Brings understated warmth and organic drape to sofas, reading chairs, and linen bedding.",
                        new BigDecimal("125.00"), new BigDecimal("150.00"), 11, true,
                        "100% European Flax",
                        List.of("/images/prod-flax-throw.jpg", "/images/cat-home.jpg"),
                        List.of(
                                spec("Dimensions", "140 x 200 cm"),
                                spec("Weave", "Yarn-Dyed Herringbone"),
                                spec("Edge Finish", "Hand-Knotted Short Fringe"),
                                spec("Certification", "OEKO-TEX Standard 100")
                        )),
                buildProduct(categoryBySlug.get("beauty"),
                        "Vetiver & Neroli Facial Serum",
                        "vetiver-neroli-facial-serum",
                        "SC-BTY-107",
                        "Cold-pressed botanical oil elixir in UV-protective amber glass.",
                        "A fast-absorbing daily facial treatment blending cold-pressed squalane, rosehip seed, wild neroli blossom, and grounding Haitian vetiver root to replenish skin barrier hydration without residue.",
                        new BigDecimal("68.00"), null, 27, false,
                        "Cold-Pressed Botanical Formula",
                        List.of("/images/prod-botanical-serum.jpg", "/images/cat-beauty.jpg"),
                        List.of(
                                spec("Volume", "50 ml / 1.7 fl oz"),
                                spec("Key Actives", "Plant Squalane, Rosehip, Neroli"),
                                spec("Packaging", "Recyclable Amber Apothecary Glass"),
                                spec("Formulation", "Vegan, Silicone-Free")
                        )),
                buildProduct(categoryBySlug.get("beauty"),
                        "Cedarwood Restorative Hand Balm",
                        "cedarwood-restorative-hand-balm",
                        "SC-BTY-108",
                        "Rich shea and cedar-leaf hand balm in a reusable stoneware jar.",
                        "Formulated for dry hands exposed to cold air and frequent washing. Unrefined shea butter, sweet almond oil, and Atlas cedarwood absorb cleanly with a matte finish.",
                        new BigDecimal("42.00"), null, 32, false,
                        "Shea Butter & Atlas Cedarwood",
                        List.of("/images/prod-hand-balm.jpg", "/images/cat-beauty.jpg"),
                        List.of(
                                spec("Net Weight", "100 ml Ceramic Vessel"),
                                spec("Aroma Profile", "Warm Cedar, Bergamot Rind"),
                                spec("Texture", "Whipped Non-Greasy Balm"),
                                spec("Skin Type", "All Skin Types")
                        )),
                buildProduct(categoryBySlug.get("accessories"),
                        "Bridle Vegetable-Tanned Card Folio",
                        "bridle-vegetable-tanned-card-folio",
                        "SC-ACC-109",
                        "Hand-stitched cognac English bridle leather slim card wallet.",
                        "Crafted from full-grain vegetable-tanned bridle hide with burnished beeswax edges and waxed linen saddle stitching. Develops a deep honeyed patina over years of pocket carry.",
                        new BigDecimal("85.00"), null, 16, false,
                        "Full-Grain Vegetable-Tanned Leather",
                        List.of("/images/prod-leather-folio.jpg", "/images/cat-accessories.jpg"),
                        List.of(
                                spec("Capacity", "6 Cards + Folded Notes"),
                                spec("Stitching", "Hand-Saddled Waxed Linen"),
                                spec("Dimensions", "102 x 74 x 8 mm"),
                                spec("Edge Finish", "Hand-Burnished Beeswax")
                        )),
                buildProduct(categoryBySlug.get("accessories"),
                        "Meridian 38mm Mechanical Field Watch",
                        "meridian-38mm-mechanical-field-watch",
                        "SC-ACC-110",
                        "Brushed 316L steel case with warm ivory dial and automatic movement.",
                        "Balanced 38mm brushed stainless steel architecture housing a regulated automatic movement visible through a sapphire exhibition back. Paired with a quick-release cognac calfskin strap.",
                        new BigDecimal("390.00"), new BigDecimal("440.00"), 5, true,
                        "316L Steel & Sapphire Crystal",
                        List.of("/images/prod-field-watch.jpg", "/images/prod-field-watch-alt.jpg"),
                        List.of(
                                spec("Case Diameter", "38 mm (10.2 mm Slim Profile)"),
                                spec("Movement", "24-Jewel Automatic (42h Reserve)"),
                                spec("Crystal", "Domed Anti-Reflective Sapphire"),
                                spec("Water Resistance", "10 ATM / 100 Meters")
                        )),
                buildProduct(categoryBySlug.get("lifestyle"),
                        "Waxed Canvas Studio Weekender",
                        "waxed-canvas-studio-weekender",
                        "SC-LIF-111",
                        "Weather-resistant 18oz sage-olive cotton canvas overnight carryall.",
                        "Constructed for three-day departures from dry-waxed 18oz Scottish cotton canvas, reinforced with solid brass rivets, bridle leather handles, and a padded 16-inch laptop sleeve.",
                        new BigDecimal("165.00"), null, 13, true,
                        "18oz Waxed Canvas & Bridle Trim",
                        List.of("/images/prod-weekender-tote.jpg", "/images/cat-lifestyle.jpg"),
                        List.of(
                                spec("Volume", "32 Liters (Carry-On Compliant)"),
                                spec("Hardware", "Sand-Cast Solid Brass"),
                                spec("Laptop Fit", "Up to 16-inch Padded Sleeve"),
                                spec("Dimensions", "48 x 32 x 21 cm")
                        )),
                buildProduct(categoryBySlug.get("lifestyle"),
                        "Machined Solid Brass Pen & Linen Journal",
                        "machined-solid-brass-pen-journal",
                        "SC-LIF-112",
                        "CNC-turned raw brass rollerball paired with 120gsm fountain-friendly paper.",
                        "Precision-turned from solid C36000 brass with an unlacquered finish that records its owner's grip over time. Accompanied by a thread-sewn lay-flat linen notebook of 192 ivory pages.",
                        new BigDecimal("64.00"), null, 4, false,
                        "C36000 Brass & Japanese Paper",
                        List.of("/images/prod-brass-pen.jpg", "/images/cat-lifestyle.jpg"),
                        List.of(
                                spec("Pen Material", "Solid Uncoated Brass (46 g)"),
                                spec("Refill Standard", "Schmidt P8126 Rollerball"),
                                spec("Notebook", "192 Pages · 120 gsm Ivory Paper"),
                                spec("Binding", "Smyth-Sewn Lay-Flat Linen")
                        ))
        );

        productRepository.saveAll(products);
        log.info("Seeded {} development categories and {} catalog products.", categories.size(), products.size());
    }

    private CategoryEntity buildCategory(
            String name,
            String slug,
            String description,
            String imageUrl,
            boolean featured
    ) {
        CategoryEntity c = new CategoryEntity();
        c.setName(name);
        c.setSlug(slug);
        c.setDescription(description);
        c.setImageUrl(imageUrl);
        c.setActive(true);
        c.setFeatured(featured);
        return c;
    }

    private ProductEntity buildProduct(
            CategoryEntity category,
            String name,
            String slug,
            String sku,
            String shortDescription,
            String description,
            BigDecimal price,
            BigDecimal compareAtPrice,
            int initialStock,
            boolean featured,
            String materialOrOrigin,
            List<String> images,
            List<ProductSpecificationEmbeddable> specs
    ) {
        ProductEntity product = new ProductEntity();
        product.setCategory(category);
        product.setName(name);
        product.setSlug(slug);
        product.setSku(sku);
        product.setShortDescription(shortDescription);
        product.setDescription(description);
        product.setPrice(price);
        product.setCompareAtPrice(compareAtPrice);
        product.setStatus(ProductStatus.ACTIVE);
        product.setFeatured(featured);
        product.setMaterialOrOrigin(materialOrOrigin);
        product.setImages(images);
        product.setSpecifications(specs);

        InventoryEntity inventory = new InventoryEntity();
        inventory.setProduct(product);
        inventory.setAvailableQuantity(initialStock);
        inventory.setLowStockThreshold(appProperties.getCommerce().getLowStockThreshold());
        product.setInventory(inventory);
        return product;
    }

    private ProductSpecificationEmbeddable spec(String label, String value) {
        return new ProductSpecificationEmbeddable(label, value);
    }
}
