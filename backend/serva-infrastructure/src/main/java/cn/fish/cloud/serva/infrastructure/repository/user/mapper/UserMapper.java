package cn.fish.cloud.serva.infrastructure.repository.user.mapper;

import cn.fish.cloud.serva.infrastructure.repository.user.entity.UserEntity;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

/**
 * 用户表 Mapper。
 *
 * <p>不标注 {@code @Mapper}，统一由启动类 {@code @MapperScan} 注册。</p>
 */
public interface UserMapper extends BaseMapper<UserEntity> {
}
