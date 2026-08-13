from abc import ABC, abstractmethod

class DatabaseAdapter(ABC):
    """
    Abstract base class for all database adapters.
    This ensures our AI service can seamlessly query Postgres, MySQL, MongoDB, etc.
    """
    
    @abstractmethod
    def list_tables(self) -> str:
        """Returns a string representation of all tables/collections."""
        pass
        
    @abstractmethod
    def describe_table(self, table_name: str) -> str:
        """Returns the schema or a description of the specified table/collection."""
        pass
        
    @abstractmethod
    def execute_query(self, query: str) -> str:
        """Executes a query string (SQL or JSON) and returns the stringified result."""
        pass

    @abstractmethod
    def get_prompt_instructions(self) -> str:
        """Returns specific instructions for the LLM on how to write queries for this engine."""
        pass
