package com.example.backend.specification;

import com.example.backend.entity.Listing;
import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

public class ListingSpecification {

    public static Specification<Listing> approved() {
        return (root, query, builder) -> builder.lower(root.get("status")).in("approved");
    }

    public static Specification<Listing> isBoosted(Boolean isBoosted) {
        return (root, query, builder) -> isBoosted == null ? builder.conjunction() : builder.equal(root.get("isBoosted"), isBoosted);
    }

    public static Specification<Listing> search(String queryText) {
        return (root, query, builder) -> {
            if (queryText == null || queryText.trim().isEmpty()) {
                return builder.conjunction();
            }
            String pattern = "%" + queryText.trim().toLowerCase(Locale.ROOT) + "%";
            
            // Join với bảng brand (vì brand là Object) và bảng spec (chứa model)
            Join<Object, Object> brandJoin = root.join("brand", JoinType.LEFT);
            Join<Object, Object> specJoin = root.join("spec", JoinType.LEFT);

            return builder.or(
                    builder.like(builder.lower(root.get("title")), pattern),
                    builder.like(builder.lower(brandJoin.get("name")), pattern), // Giả sử Brand có trường name
                    builder.like(builder.lower(specJoin.get("model")), pattern), // Model nằm trong Spec
                    builder.like(builder.lower(root.get("description")), pattern)
            );
        };
    }

    public static Specification<Listing> minPrice(Double minPrice) {
        return (root, query, builder) -> minPrice == null ? builder.conjunction() : builder.greaterThanOrEqualTo(root.get("price"), minPrice);
    }

    public static Specification<Listing> maxPrice(Double maxPrice) {
        return (root, query, builder) -> maxPrice == null ? builder.conjunction() : builder.lessThanOrEqualTo(root.get("price"), maxPrice);
    }

    public static Specification<Listing> valuesIn(String fieldName, List<String> values) {
        return (root, query, builder) -> {
            if (values == null || values.isEmpty()) {
                return builder.conjunction();
            }
            List<String> cleaned = values.stream()
                    .filter(v -> v != null && !v.isBlank())
                    .map(v -> v.trim().toLowerCase(Locale.ROOT))
                    .collect(Collectors.toList());
            if (cleaned.isEmpty()) {
                return builder.conjunction();
            }

            Expression<String> field;
            // Phân loại: Nếu filter brand thì tìm theo tên của brand, nếu condition thì tìm trong spec
            if (fieldName.equals("brand")) {
                Join<Object, Object> brandJoin = root.join("brand", JoinType.INNER);
                field = builder.lower(brandJoin.get("name"));
            } else if (fieldName.equals("condition") || fieldName.equals("laptopCondition")) {
                Join<Object, Object> specJoin = root.join("spec", JoinType.INNER);
                field = builder.lower(specJoin.get("laptopCondition"));
            } else {
                field = builder.lower(root.get(fieldName));
            }

            Predicate[] predicates = cleaned.stream()
                    .map(value -> builder.equal(field, value))
                    .toArray(Predicate[]::new);
            return builder.or(predicates);
        };
    }

    public static Specification<Listing> fieldContainsAny(String fieldName, List<String> values) {
        return (root, query, builder) -> {
            if (values == null || values.isEmpty()) {
                return builder.conjunction();
            }
            List<String> cleaned = values.stream()
                    .filter(v -> v != null && !v.isBlank())
                    .collect(Collectors.toList());
            if (cleaned.isEmpty()) {
                return builder.conjunction();
            }
            
            // ram và storage đều nằm ở bảng ListingSpec
            Join<Object, Object> specJoin = root.join("spec", JoinType.INNER);
            Expression<String> field = specJoin.get(fieldName);

            Predicate[] predicates = cleaned.stream()
                    .map(value -> builder.like(builder.lower(field), "%" + value.toLowerCase() + "%"))
                    .toArray(Predicate[]::new);
            return builder.or(predicates);
        };
    }
}