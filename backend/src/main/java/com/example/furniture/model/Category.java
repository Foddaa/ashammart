package com.example.furniture.model;

import com.example.furniture.ENUMS.Gender;
import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table
@Data
public class Category {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    String name;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "varchar(16) default 'UNISEX'")
    private Gender gender = Gender.UNISEX;
    @OneToMany(mappedBy = "category")
    @JsonIgnore
    private List<Product> products=new ArrayList<>();
    @JsonCreator
    public Category(@JsonProperty("id") Long id) {
        this.id = id;
    }
    public Category(){

    }

}
