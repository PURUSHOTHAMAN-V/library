package com.eaproc.tutorials.librarymanagement.web.controller;

import com.eaproc.tutorials.librarymanagement.config.annotation.AdminOnlyEndpoint;
import com.eaproc.tutorials.librarymanagement.domain.model.UserEntity;
import com.eaproc.tutorials.librarymanagement.service.UserService;
import com.eaproc.tutorials.librarymanagement.web.dto.UserDto;
import com.eaproc.tutorials.librarymanagement.web.response.ErrorResponse;
import org.modelmapper.ModelMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    private final UserService userService;
    private final ModelMapper modelMapper;

    public AdminUserController(UserService userService) {
        this.userService = userService;
        this.modelMapper = new ModelMapper();
    }

    @GetMapping
    @AdminOnlyEndpoint
    public ResponseEntity<?> getAllUsers() {
        try {
            List<UserEntity> users = userService.getAllUsers();
            List<UserDto> userDtos = users.stream()
                    .map(user -> {
                        UserDto dto = modelMapper.map(user, UserDto.class);
                        // Manually set role name from role entity
                        if (user.getRoleEntity() != null) {
                            dto.setRole(user.getRoleEntity().getName());
                            dto.setRoleId(user.getRoleEntity().getId());
                        }
                        // Format created date
                        if (user.getCreatedAt() != null) {
                            dto.setCreatedAt(user.getCreatedAt().toString());
                        }
                        return dto;
                    })
                    .collect(Collectors.toList());
            return ResponseEntity.ok(userDtos);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to fetch users: " + e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    @AdminOnlyEndpoint
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        try {
            Optional<UserEntity> userEntity = userService.findUserById(id);
            if (userEntity.isPresent()) {
                UserDto userDto = modelMapper.map(userEntity.get(), UserDto.class);
                return ResponseEntity.ok(userDto);
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ErrorResponse("User not found"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to fetch user: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @AdminOnlyEndpoint
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            Optional<UserEntity> userEntity = userService.findUserById(id);
            if (userEntity.isPresent()) {
                userService.deleteUser(id);
                return ResponseEntity.noContent().build();
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ErrorResponse("User not found"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse("Cannot delete user: " + e.getMessage()));
        }
    }
}