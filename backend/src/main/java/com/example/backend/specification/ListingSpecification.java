package com.example.backend.specification;

import com.example.backend.entity.Listing;
import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

public class ListingSpecification {

    public static Specification<Listing> approved() {
        return (root, query, builder) -> builder.lower(root.get("status")).in("approved", "available");
    }

    public static Specification<Listing> search(String queryText) {
        return (root, query, builder) -> {
            if (queryText == null || queryText.trim().isEmpty()) {
                return builder.conjunction();
            }
            String pattern = "%" + queryText.trim().toLowerCase(Locale.ROOT) + "%";
            return builder.or(
                    builder.like(builder.lower(root.get("title")), pattern),
                    builder.like(builder.lower(root.get("brand")), pattern),
                    builder.like(builder.lower(root.get("model")), pattern),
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
            Expression<String> field = builder.lower(root.get(fieldName));
            Predicate[] predicates = cleaned.stream()
                    .map(value -> builder.equal(field, value))
                    .toArray(Predicate[]::new);
            return builder.or(predicates);
        };
    }
}